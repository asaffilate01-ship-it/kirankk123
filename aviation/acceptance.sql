-- Run with the migration inside a rollback first. No messages or persistent accounts.
begin;
do $$
declare
 tenant_id uuid:=gen_random_uuid(); ids uuid[]:='{}'; roles text[]:=array['learner','coordinator','employer','reviewer','tutor','learner','learner'];
 i int; app jsonb; host jsonb; v jsonb; bad boolean; who int; r jsonb;
begin
 if has_function_privilege('anon','public.academy_workspace(jsonb)','execute') or has_table_privilege('authenticated','aviation.events','select') then raise exception 'exposed';end if;
 for i in 1..7 loop
  ids[i]:=gen_random_uuid();
  insert into auth.users(id) values(ids[i]);
  insert into aviation.members values(ids[i],case when i=6 then gen_random_uuid() else tenant_id end,case when i=7 then 'DE' else 'PK' end,'ac'||i,roles[i],true);
 end loop;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',ids[1])::text,true);
 perform public.academy_workspace('{"action":"apply","course":0,"sector":0}');
 app:=public.academy_workspace('{"action":"read"}')->'rows'->0;
 if app->>'state' is distinct from 'requested' then raise exception 'request'; end if;
 perform public.academy_workspace('{"action":"study","course":1,"score":9,"total":10}');
 foreach i in array array[3,6,7] loop
  perform set_config('request.jwt.claims',jsonb_build_object('sub',ids[i],'aal','aal2')::text,true);
  if jsonb_array_length(public.academy_workspace('{"action":"read"}')->'rows')<>0 then raise exception 'isolation'; end if;
 end loop;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',ids[2],'aal','aal1')::text,true);
 begin perform public.academy_workspace('{"action":"read"}');raise exception 'MFA';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',ids[2],'aal','aal2')::text,true);
 perform public.academy_workspace('{"action":"gate","seq":0,"phase":5,"evidence":"XX"}');
 perform public.academy_workspace('{"action":"permit","seq":0,"scope":"Test","bodyId":10,"due":"2099-01-01","evidence":"XX"}');
 host:='{"action":"agreement","host":"ac3","sector":0,"seq":0,"stage":"proposed","evidence":"XX"}';
 perform public.academy_workspace(host);
 select jsonb_build_object('seq',seq,'stage','verified') into v from aviation.latest where tenant=tenant_id and ref='host-ac3-0';
 perform set_config('request.jwt.claims',jsonb_build_object('sub',ids[4],'aal','aal2')::text,true);
 perform public.academy_workspace(host||v);
 foreach who in array array[2,5,2,1,3,2,3,5,4,3,2] loop
  perform set_config('request.jwt.claims',jsonb_build_object('sub',ids[who],'aal','aal2')::text,true);
  select x into r from jsonb_array_elements(public.academy_workspace('{"action":"read"}')->'rows') x where x->>'ref'=app->>'ref';
  if r is null or (who=3 and (r?'learner' or r?'history')) then raise exception 'role %',who;end if;
  if r->>'state' in ('offered','accepted') then
   begin perform public.academy_workspace(r||'{"action":"advance","evidence":"XX"}'::jsonb);raise exception 'missing checks';exception when insufficient_privilege then null;end;
  end if;
  perform public.academy_workspace(r||jsonb_build_object('action','advance','employer','ac3','tutor','ac5','outcome',case when who=5 then 'met' else 'interview' end,'evidence','XX','consent',true,'safeguarding',true,'age',true,'insurance',true,'pay',true,'access',true,'supervision',true));
 end loop;
 if not exists(select from aviation.latest where tenant=tenant_id and data->>'state'='closed') then raise exception 'closure';end if;
end $$;
rollback;
