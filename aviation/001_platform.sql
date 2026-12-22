-- Apply to the dedicated iTech academy project. No public tables or default grants.
begin;
create schema aviation;
revoke all on schema aviation from public,anon,authenticated;
create table aviation.members (
 uid uuid primary key references auth.users(id) on delete restrict,
 tenant uuid not null, region text not null check(region in ('PK','UK','DE')),
 code text not null check(code ~ '^[A-Za-z0-9_-]{2,48}$'),
 kind text not null check(kind in ('learner','employer','reviewer','coordinator','tutor')),
 enabled boolean not null default false,
 unique(tenant,region,code)
);
create table aviation.events(
 seq bigint generated always as identity primary key, tenant uuid not null,
 region text not null, ref text not null, actor text not null,
 stamp timestamptz not null default clock_timestamp(), data jsonb not null,
 foreign key(tenant,region,actor) references aviation.members(tenant,region,code)
);
create index aviation_stream on aviation.events(tenant,region,ref,seq desc);
alter table aviation.members enable row level security;
alter table aviation.events enable row level security;
revoke all on all tables in schema aviation from anon,authenticated,public;
create view aviation.latest as select distinct on (tenant,region,ref) *
from aviation.events order by tenant,region,ref,seq desc;
revoke all on aviation.latest from anon,authenticated,public;

create function aviation.require(ok boolean) returns void language plpgsql set search_path='' as $$
begin if ok is not true then raise insufficient_privilege using message='Action unavailable'; end if; end $$;
create function aviation.action(b jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 m aviation.members; prev aviation.events; old jsonb; item jsonb; items jsonb:='[]';
 people jsonb:='[]'; a text:=b->>'action'; k text:=b->>'ref'; ev text:=b->>'evidence';
 s integer:=(b->>'sector')::int; c integer:=(b->>'course')::int; p integer:=(b->>'phase')::int;
 body_id integer:=(b->>'bodyId')::int; stage text; next_stage text; host text; due date;
 staff boolean; qa boolean; confirmed boolean; sender text; row_event aviation.events;
 transitions constant jsonb:='{"requested":["coordinator","screened"],"screened":["tutor","prepared"],"prepared":["coordinator","offered"],"offered":["learner","consented"],"consented":["employer","accepted"],"accepted":["coordinator","cleared"],"cleared":["employer","supervised"],"supervised":["tutor","assessed"],"assessed":["reviewer","reviewed"],"reviewed":["employer","feedback"],"feedback":["coordinator","closed"]}';
begin
 select * into m from aviation.members where uid=auth.uid() and enabled for share;
 perform aviation.require(m.uid is not null and octet_length(b::text)<=4096);
 staff:=m.kind='coordinator'; qa:=m.kind='reviewer';
 perform aviation.require(m.kind='learner' or auth.jwt()->>'aal'='aal2');
 if a='read' then
  if staff then select coalesce(jsonb_agg(jsonb_build_object('id',code,'role',kind)),'[]') into people
  from aviation.members where tenant=m.tenant and region=m.region and enabled and kind in ('employer','tutor'); end if;
  for row_event in select * from aviation.latest l where l.tenant=m.tenant and l.region=m.region
   and (staff or qa or (m.kind='learner' and l.data->>'learner'=m.code)
    or (m.kind='tutor' and l.data->>'tutor'=m.code)
    or (m.kind='employer' and l.data->>'employer'=m.code and l.data->>'state' in ('consented','accepted','cleared','supervised','assessed','reviewed','feedback')
    and exists(select 1 from aviation.latest h where h.tenant=m.tenant and h.region=m.region and h.ref='host-'||m.code||'-'||(l.data->>'sector') and h.data->>'state'='verified')))
  loop
   item:=row_event.data; stage:=item->>'state';
   if m.kind='employer' then
    item:=jsonb_build_object('sector',item->'sector','course',item->'course','state',stage);
   else
    item:=item||jsonb_build_object('history',(select jsonb_agg(jsonb_build_array(e.stamp,e.actor,e.data->>'state') order by e.seq)
     from aviation.events e where e.tenant=m.tenant and e.region=m.region and e.ref=row_event.ref));
   end if;
   items:=items||jsonb_build_array(item||jsonb_build_object('ref',row_event.ref,'seq',row_event.seq,'next',
     case when transitions->stage->>0=m.kind then transitions->stage->>1 end));
  end loop;
  return jsonb_build_object('user',jsonb_build_object('region',m.region,'role',m.kind,'id',m.code),'rows',items,'people',people);
 end if;
 perform pg_advisory_xact_lock(hashtextextended(m.tenant::text||m.region,0));
 if a in ('agreement','gate','permit','advance') then perform aviation.require(ev ~ '^[A-Za-z0-9_-]{2,48}$'); end if;
 case a
 when 'apply' then k:=gen_random_uuid()::text;
 when 'agreement' then k:='host-'||(b->>'host')||'-'||s;
 when 'gate' then k:='phase-'||p;
 when 'permit' then k:='permit-'||body_id||'-'||(b->>'scope');
 when 'study' then k:='study-'||m.code||'-'||c;
 else perform aviation.require(a in ('practice','advance','withdraw') and k ~ '^[a-f0-9-]{36}$');
 end case;
 select * into prev from aviation.latest where tenant=m.tenant and region=m.region and ref=k;
 old:=prev.data; stage:=old->>'state';
 if a not in ('apply','study') then perform aviation.require(coalesce(prev.seq,0)=(b->>'seq')::bigint); end if;
 if a='apply' then
  perform aviation.require(m.kind='learner' and c between 0 and 28 and s between 0 and 7 and
   not exists(select from aviation.latest where tenant=m.tenant and region=m.region and data->>'learner'=m.code and data->>'course'=c::text and data->>'state' not in ('closed','withdrawn')));
  item:=jsonb_build_object('learner',m.code,'state','requested','course',c,'sector',s);
 elsif a='study' then
  perform aviation.require(m.kind='learner' and c between 0 and 28 and (b->>'score')::int between 0 and (b->>'total')::int and (b->>'total')::int between 1 and 100);
  item:=jsonb_build_object('learner',m.code,'state','practice','module',c,'score',(b->>'score')::int,'total',(b->>'total')::int,'verified',false);
 elsif a='agreement' then
  host:=b->>'host';
  perform aviation.require(s between 0 and 7 and exists(select from aviation.members where tenant=m.tenant and region=m.region and code=host and kind='employer' and enabled)
    and ((staff and b->>'stage' in ('proposed','paused')) or (qa and stage='proposed' and b->>'stage'='verified' and prev.actor<>m.code)));
  item:=jsonb_build_object('host',host,'state',b->>'stage','sector',s,'evidence',ev);
 elsif a='gate' then
  perform aviation.require(p between 0 and 12 and (staff or (qa and stage='submitted' and prev.actor<>m.code)));
  item:=jsonb_build_object('phase',p,'state',case when staff then 'submitted' else 'checked' end,'evidence',ev);
 elsif a='permit' then
  due:=case when staff then (b->>'due')::date else (old->>'due')::date end;
  perform aviation.require(body_id between 0 and 15 and (b->>'scope') ~ '^[A-Za-z0-9_]{2,48}$'
   and (case body_id when 7 then 'UK' when 8 then 'DE' when 9 then 'DE' when 10 then 'PK' else m.region end)=m.region
   and due>=current_date and isfinite(due) and (staff or (qa and stage='logged' and prev.actor<>m.code)));
  item:=jsonb_build_object('scope',b->>'scope','bodyId',body_id,'due',due,'evidence',ev,'sourceEvidence',case when staff then ev else old->>'evidence' end,'state',case when staff then 'logged' else 'internally checked' end);
 else
  perform aviation.require(old ? 'learner' and stage not in ('withdrawn','closed'));
  if a='withdraw' then
   perform aviation.require(m.kind='learner' and old->>'learner'=m.code);
   item:=old||'{"state":"withdrawn"}'::jsonb;
  elsif a='practice' then
   perform aviation.require(old->>'learner'=m.code and m.kind='learner' and stage in ('requested','screened','prepared')
    and b#>>'{practice,kind}' ~ '^(bank-[0-3]|lab-([0-9]|1[01]))$'
    and (b#>>'{practice,score}')::int between 0 and case when b#>>'{practice,kind}' like 'bank-%' then 5 else 1 end);
   item:=old||jsonb_build_object('practice',jsonb_build_object('kind',b#>>'{practice,kind}','score',(b#>>'{practice,score}')::int,'total',case when b#>>'{practice,kind}' like 'bank-%' then 5 else 1 end,'verified',false));
  else
   perform aviation.require(transitions->stage->>0=m.kind and (staff or qa or old->>m.kind=m.code));
   host:=case when stage='requested' then b->>'employer' else old->>'employer' end;
   perform aviation.require(exists(select from aviation.latest where tenant=m.tenant and region=m.region and ref='host-'||host||'-'||(old->>'sector') and data->>'state'='verified')
     and exists(select from aviation.members where tenant=m.tenant and region=m.region and code=host and kind='employer' and enabled));
   next_stage:=transitions->stage->>1;
   item:=old||jsonb_build_object('state',next_stage,'evidence',ev);
   if stage='requested' then
    perform aviation.require(exists(select from aviation.members where tenant=m.tenant and region=m.region and code=b->>'tutor' and kind='tutor' and enabled));
    item:=item||jsonb_build_object('employer',host,'tutor',b->>'tutor');
   elsif stage='offered' then perform aviation.require(b @> '{"consent":true}');
   elsif stage='accepted' then perform aviation.require(b @> '{"safeguarding":true,"insurance":true,"age":true,"access":true,"pay":true,"supervision":true}');
    item:=item||'{"checks":true}';
   elsif stage='supervised' then
    perform aviation.require(b->>'outcome' in ('met','revise'));
    item:=item||jsonb_build_object('assessment',b->>'outcome','state',case when b->>'outcome'='revise' then 'cleared' else 'assessed' end);
   elsif stage='reviewed' then
    perform aviation.require(b->>'outcome' in ('noVacancy','interview','furtherTraining'));
    item:=item||jsonb_build_object('feedback',b->>'outcome');
   end if;
  end if;
 end if;
 insert into aviation.events(tenant,region,actor,ref,data) values(m.tenant,m.region,m.code,k,item);
 return '{"ok":true}';
end $$;
revoke all on all functions in schema aviation from public,anon,authenticated;
grant usage on schema aviation to authenticated;
grant execute on function aviation.action(jsonb) to authenticated;
create function public.academy_workspace(b jsonb) returns jsonb language sql security invoker set search_path='' as $$select aviation.action(b)$$;
revoke all on function public.academy_workspace(jsonb) from public,anon;
grant execute on function public.academy_workspace(jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
