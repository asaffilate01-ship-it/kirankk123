-- Forward only. Run after 001. No account, membership, enrolment or automatic data exchange.
begin;
create table aviation.classwork(
  id uuid primary key default gen_random_uuid(), tenant uuid not null, region text not null,
  course int not null check(course between 0 and 28),
  learner uuid not null references aviation.members(uid), tutor uuid not null references aviation.members(uid),
  created_by uuid not null references aviation.members(uid),
  created_at timestamptz not null default now(), check(learner<>tutor)
);
create table aviation.classlog(
  assignment uuid not null references aviation.classwork(id),
  revision int not null check(revision>0), actor uuid not null references aviation.members(uid),
  status text not null check(status in ('assigned','accepted','submitted','revision','reviewed','withdrawn')),
  recorded timestamptz not null default clock_timestamp(), payload jsonb not null,
  primary key(assignment,revision)
);
alter table aviation.classwork enable row level security;
alter table aviation.classlog enable row level security;
revoke all on aviation.classwork,aviation.classlog from public,anon,authenticated;
create index classroom_lookup on aviation.classwork(tenant,region,learner,tutor);
create function aviation.classroom(b jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 m aviation.members; w aviation.classwork; last_event aviation.classlog;
 op text:=b->>'op'; stage text; n integer; entry jsonb:='{}'; result jsonb;
begin
 select * into m from aviation.members where uid=auth.uid() and enabled for share;
 perform aviation.require(m.uid is not null and m.kind in ('learner','tutor','coordinator','reviewer')
    and (m.kind='learner' or auth.jwt()->>'aal'='aal2') and octet_length(b::text)<=6000);
 if op='list' then
  select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'course',c.course,'learner',l.code,'tutor',t.code,
    'log',(select jsonb_agg(jsonb_build_object('revision',e.revision,'status',e.status,'time',e.recorded,
       'payload',case when m.kind='coordinator' then '{}'::jsonb else e.payload end) order by e.revision)
       from aviation.classlog e where e.assignment=c.id)) order by c.created_at desc),'[]') into result
  from aviation.classwork c join aviation.members l on l.uid=c.learner join aviation.members t on t.uid=c.tutor
  join lateral (select status from aviation.classlog where assignment=c.id order by revision desc limit 1) latest on true
  where c.tenant=m.tenant and c.region=m.region and l.tenant=c.tenant and t.tenant=c.tenant
    and l.region=c.region and t.region=c.region and l.kind='learner' and t.kind='tutor'
    and (m.kind='coordinator' or (m.kind='learner' and c.learner=m.uid) or
      (l.enabled and t.enabled and latest.status<>'withdrawn' and
       ((m.kind='tutor' and c.tutor=m.uid) or (m.kind='reviewer' and latest.status='reviewed'))));
  return result;
 end if;
 if op='assign' then
   perform aviation.require(m.kind='coordinator');
   perform pg_advisory_xact_lock(hashtextextended(m.tenant::text||m.region||'classwork',0));
   select uid into w.learner from aviation.members where tenant=m.tenant and region=m.region and kind='learner' and enabled and code=b->>'learner' for share;
   select uid into w.tutor from aviation.members where tenant=m.tenant and region=m.region and kind='tutor' and enabled and code=b->>'tutor' for share;
   w.course:=(b->>'course')::int;
   perform aviation.require(w.learner is not null and w.tutor is not null and w.course between 0 and 28 and
    not exists(select from aviation.classwork c where c.tenant=m.tenant and c.region=m.region and
     c.learner=w.learner and c.course=w.course and
     (select status from aviation.classlog where assignment=c.id order by revision desc limit 1) not in ('reviewed','withdrawn')));
   insert into aviation.classwork(tenant,region,course,learner,tutor,created_by)
     values(m.tenant,m.region,w.course,w.learner,w.tutor,m.uid) returning * into w;
   stage:='assigned'; n:=1;
 else
   select * into w from aviation.classwork where id=(b->>'id')::uuid and tenant=m.tenant and region=m.region for update;
   perform aviation.require(w.id is not null);
   select * into last_event from aviation.classlog where assignment=w.id order by revision desc limit 1;
   perform aviation.require(last_event.revision=(b->>'revision')::int and last_event.status<>'withdrawn');
   n:=last_event.revision+1;
   if op='withdraw' then
     perform aviation.require(m.uid=w.learner and m.kind='learner'); stage:='withdrawn';
   else
     perform aviation.require((select count(*) from aviation.members where enabled and tenant=m.tenant and region=m.region
       and ((uid=w.learner and kind='learner') or (uid=w.tutor and kind='tutor')))=2);
     if op='accept' then
       perform aviation.require(m.uid=w.learner and last_event.status='assigned' and b->'consent'='true'::jsonb);
       stage:='accepted'; entry:='{"purpose":"institutional-practice-only"}';
     elsif op='submit' then
       perform aviation.require(m.uid=w.learner and last_event.status in ('accepted','revision') and
          length(trim(b->>'note')) between 20 and 640 and jsonb_typeof(b->'note')='string' and
          (b->>'value')::int between 0 and 999999 and length(b->>'choice') between 2 and 250 and jsonb_typeof(b->'choice')='string');
       stage:='submitted'; entry:=jsonb_build_object('note',b->>'note','value',(b->>'value')::int,'choice',b->>'choice','verified',false);
     elsif op='mark' then
       perform aviation.require(m.uid=w.tutor and m.kind='tutor' and last_event.status='submitted' and
         b->>'decision' in ('reviewed','revision') and jsonb_typeof(b->'feedback')='string' and
         length(trim(b->>'feedback')) between 8 and 640 and jsonb_array_length(b->'marks')=4 and
         not exists(select from jsonb_array_elements(b->'marks') as a(x) where x not in ('0'::jsonb,'1'::jsonb,'2'::jsonb)) and
         (b->>'decision'='revision' or not (b->'marks' @> '[0]'::jsonb)));
       stage:=b->>'decision';
       entry:=jsonb_build_object('feedback',b->>'feedback','marks',b->'marks','purpose','formative-only');
     else perform aviation.require(false); end if;
   end if;
 end if;
 insert into aviation.classlog(assignment,revision,actor,status,payload) values(w.id,n,m.uid,stage,entry);
 return jsonb_build_object('id',w.id,'revision',n,'status',stage);
end $$;
revoke all on function aviation.classroom(jsonb) from public,anon;
grant execute on function aviation.classroom(jsonb) to authenticated;
create function public.academy_classroom(b jsonb) returns jsonb language sql security invoker set search_path='' as $$select aviation.classroom(b)$$;
revoke all on function public.academy_classroom(jsonb) from public,anon;
grant execute on function public.academy_classroom(jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
