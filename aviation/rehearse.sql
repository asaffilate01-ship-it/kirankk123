-- Disposable database only
create role anon;
create role authenticated;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.jwt() returns jsonb language sql stable as $$select current_setting('request.jwt.claims',true)::jsonb$$;
create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;
\ir 001_platform.sql
\ir 002_classroom.sql
\ir 003_dispatch.sql
\ir acceptance.sql
\ir classroom-acceptance.sql
\ir dispatch-acceptance.sql
