-- Internal evidence only. No regulatory privileges, flight identifiers or documents.
begin;
create table aviation.dispatch_journal(
 tenant uuid not null, ref text not null, revision int not null,
 actor uuid not null references aviation.members(uid), recorded timestamptz not null default now(),
 op text not null, duty date, details jsonb not null,
 primary key(tenant,ref,revision)
);
alter table aviation.dispatch_journal enable row level security;
revoke all on aviation.dispatch_journal from public,anon,authenticated;
create function aviation.dispatch_log(b jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 m aviation.members; p aviation.events; h aviation.events; cfg aviation.dispatch_journal;
 k text:=b->>'ref'; op text:=b->>'op'; d date; today date:=(now() at time zone 'Asia/Karachi')::date;
 n int; info jsonb; days jsonb; prev text; valid boolean; a date; z date;
begin
 select * into m from aviation.members where uid=auth.uid() and enabled and region='PK' for share;
 perform aviation.require(m.uid is not null and (m.kind='learner' or auth.jwt()->>'aal'='aal2') and octet_length(b::text)<=1600);
 perform pg_advisory_xact_lock(hashtextextended(m.tenant::text||m.region,0));
 select * into p from aviation.latest where tenant=m.tenant and region='PK' and ref=k;
 perform aviation.require(p.data->>'course' in ('14','15') and p.data->>'sector' in ('1','2')
  and p.data->>'state' in ('cleared','supervised','assessed','reviewed','feedback','closed')
  and p.data @> '{"checks":true}'
  and (m.kind in ('coordinator','reviewer') or (p.data->>m.kind=m.code and
    (m.kind<>'employer' or p.data->>'state'<>'closed'))));
 select * into h from aviation.latest where tenant=m.tenant and region='PK'
  and ref='host-'||(p.data->>'employer')||'-'||(p.data->>'sector');
 perform aviation.require(h.data->>'state'='verified' and
  (select count(*) from aviation.members x where x.enabled and x.tenant=m.tenant and x.region='PK'
    and x.kind in ('employer','learner','tutor') and x.code=p.data->>x.kind)=3);
 select coalesce(max(revision),0) into n from aviation.dispatch_journal where tenant=m.tenant and ref=k;
 select * into cfg from aviation.dispatch_journal j where tenant=m.tenant and ref=k and j.op in ('setup','pause') order by revision desc limit 1;
 a:=(cfg.details->>'start')::date; z:=(cfg.details->>'until')::date;
 valid:=coalesce(cfg.op='setup' and cfg.details->>'agreement'=h.seq::text and today between a and z,false);
 if op='read' then
  select coalesce(jsonb_agg(jsonb_build_object('date',j.duty,'state',j.op,'dom',j.details->'dom','intl',j.details->'intl',
   'recent',j.duty >= (today-interval '6 months')::date and j.duty<today,
   'proof',case when m.kind in ('reviewer','coordinator','employer') then j.details->>'proof' end) order by j.duty desc),'[]') into days
  from (select distinct on (duty) * from aviation.dispatch_journal where tenant=m.tenant and ref=k and duty is not null order by duty,revision desc) j;
  return jsonb_build_object('revision',n,'valid',valid,'days',days,'today',today,'start',a,'until',z,
   'config',case when m.kind in ('coordinator','reviewer') then cfg.details end);
 end if;
 perform aviation.require((b->>'revision')::int=n and p.data->>'state'='cleared' and b->>'proof' ~ '^[A-Za-z0-9_-]{3,48}$');
 info:=jsonb_build_object('proof',b->>'proof');
 if op='setup' then
  a:=(b->>'start')::date; z:=(b->>'until')::date;
  perform aviation.require(m.kind='coordinator' and b->>'centre' ~ '^[A-Za-z0-9_-]{3,48}$'
    and b->>'supervisor' ~ '^[A-Za-z0-9_-]{3,48}$' and b @> '{"verified":true}'
    and a>=today and z>=a and z<=a+366);
  info:=info||jsonb_build_object('start',a,'until',z,'centre',b->>'centre','supervisor',b->>'supervisor','agreement',h.seq);
 elsif op='pause' then
  perform aviation.require(m.kind='coordinator' and cfg.op='setup');
 else
  d:=(b->>'date')::date;
  select j.op,j.details into prev,info from aviation.dispatch_journal j
    where j.tenant=m.tenant and j.ref=k and j.duty=d order by j.revision desc limit 1;
  if op='submit' then
   perform aviation.require(m.kind='employer' and valid and d between a and today and (prev is null or prev='return')
    and b @> '{"verified":true}' and b->>'dom' ~ '^[0-9]{1,2}$' and b->>'intl' ~ '^[0-9]{1,2}$');
   info:=jsonb_build_object('dom',(b->>'dom')::int,'intl',(b->>'intl')::int,'proof',b->>'proof','setup',cfg.revision);
  else
   perform aviation.require(m.kind='reviewer' and ((op='check' and valid and prev='submit' and info->>'setup'=cfg.revision::text)
     or (op='return' and prev in ('submit','check'))));
   info:=info||jsonb_build_object('review',b->>'proof');
  end if;
 end if;
 insert into aviation.dispatch_journal(tenant,ref,revision,actor,op,duty,details) values(m.tenant,k,n+1,m.uid,op,d,info);
 return '{"ok":true}';
end $$;
revoke all on function aviation.dispatch_log(jsonb) from public,anon,authenticated;
grant execute on function aviation.dispatch_log(jsonb) to authenticated;
create function public.academy_dispatch_log(b jsonb) returns jsonb language sql security invoker set search_path='' as $$select aviation.dispatch_log(b)$$;
revoke all on function public.academy_dispatch_log(jsonb) from public,anon;
grant execute on function public.academy_dispatch_log(jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
