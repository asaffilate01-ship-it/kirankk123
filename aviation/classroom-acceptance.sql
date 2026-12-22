begin;
do $$
declare
 tenant_id uuid:=gen_random_uuid(); users uuid[]:='{}';
 roles text[]:=array['coordinator','learner','tutor','reviewer','employer','tutor','learner','learner'];
 i int; a jsonb; v jsonb; who int;
begin
 if has_function_privilege('anon','public.academy_classroom(jsonb)','execute') or has_table_privilege('authenticated','aviation.classlog','select') then raise exception 'privileges'; end if;
 for i in 1..8 loop
  users[i]:=gen_random_uuid();
  insert into auth.users(id) values(users[i]);
  insert into aviation.members values(users[i],case when i=8 then gen_random_uuid() else tenant_id end,case when i=7 then 'DE' else 'PK' end,'ct'||i,roles[i],true);
 end loop;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',users[1],'aal','aal2')::text,true);
 a:=public.academy_classroom('{"op":"assign","course":8,"learner":"ct2","tutor":"ct3"}');
 if public.academy_classroom('{"op":"list"}')->0->>'learner' is distinct from 'ct2' then raise exception 'list';end if;
 foreach who in array array[4,6,7,8] loop
  perform set_config('request.jwt.claims',jsonb_build_object('sub',users[who],'aal','aal2')::text,true);
  if public.academy_classroom('{"op":"list"}')<>'[]' then raise exception 'isolation';end if;
 end loop;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',users[2])::text,true);
 begin perform public.academy_classroom(a||'{"op":"accept"}');raise exception 'consent';exception when insufficient_privilege then null;end;
 a:=public.academy_classroom(a||'{"op":"accept","consent":true}');
 v:=a||'{"op":"submit","note":"Fictional review at 12:30","choice":"Refer","value":20}';
 a:=public.academy_classroom(v);
 begin perform public.academy_classroom(v);raise exception 'stale';exception when insufficient_privilege then null;end;
 v:=a||'{"op":"mark","feedback":"Good handover","decision":"reviewed","marks":[2,2,1,2]}';
 foreach who in array array[3,6,5,2] loop
  perform set_config('request.jwt.claims',jsonb_build_object('sub',users[who],'aal',case when who=3 then 'aal1' else 'aal2' end)::text,true);
  begin perform public.academy_classroom(v);raise exception 'role';exception when insufficient_privilege then null;end;
 end loop;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',users[3],'aal','aal2')::text,true);
 begin perform public.academy_classroom(v||'{"marks":[0,1,1,1]}');raise exception 'zero';exception when insufficient_privilege then null;end;
 a:=public.academy_classroom(v);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',users[4],'aal','aal2')::text,true);
 if public.academy_classroom('{"op":"list"}')->0->'log'->3->'payload'->>'feedback' is distinct from 'Good handover' then raise exception 'feedback';end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',users[2])::text,true);
 perform public.academy_classroom(a||'{"op":"withdraw"}');
 perform set_config('request.jwt.claims',jsonb_build_object('sub',users[3],'aal','aal2')::text,true);
 if public.academy_classroom('{"op":"list"}')<>'[]' then raise exception 'withdrawal';end if;
end $$;
rollback;
