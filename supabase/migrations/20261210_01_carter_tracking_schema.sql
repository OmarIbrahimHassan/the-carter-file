-- The Carter File: tracking + admin (docs/ADMIN_DESIGN.md). Applied 2026-12-10 to project kbcjbzujvvmntdmfqueo by Claude.

create table public.runs (
  id            uuid primary key default gen_random_uuid(),
  token         uuid not null default gen_random_uuid(),
  employee_id   text not null check (char_length(btrim(employee_id)) between 1 and 40),
  full_name     text not null check (char_length(btrim(full_name)) between 1 and 80),
  game_version  text check (game_version is null or char_length(game_version) <= 20),
  started_at    timestamptz not null default now(),
  finished_at   timestamptz,
  score         int  check (score is null or score between 0 and 243),
  passed        boolean,
  rank          text check (rank is null or char_length(rank) <= 40),
  quiz_correct  int  check (quiz_correct is null or quiz_correct between 0 and 10),
  quiz          jsonb check (quiz is null or pg_column_size(quiz) < 8000)
);
create index runs_started_at_idx on public.runs (started_at desc);
create index runs_employee_id_idx on public.runs (employee_id);

create table public.room_settings (
  room            smallint primary key check (room between 1 and 5),
  topic           text not null,
  target_seconds  int check (target_seconds is null or target_seconds between 30 and 7200),
  updated_at      timestamptz not null default now(),
  updated_by      uuid references auth.users(id) on delete set null
);
insert into public.room_settings (room, topic) values
  (1, 'Conflict of Interest'), (2, 'Gifts & Hospitality'), (3, 'Supplier Due Diligence'),
  (4, 'Facilitation Payment'), (5, 'Competition Law');

create table public.run_rooms (
  run_id         uuid not null references public.runs(id) on delete cascade,
  room           smallint not null check (room between 1 and 5),
  topic          text not null,
  points         int not null check (points between 0 and 100),
  max_points     int not null check (max_points between 0 and 100),
  first_try      boolean not null,
  wrong_answers  int not null default 0 check (wrong_answers between 0 and 50),
  hint_used      boolean not null default false,
  auto_hint      boolean not null default false,
  seconds        int check (seconds is null or seconds between 0 and 86400),
  completed_at   timestamptz not null default now(),
  primary key (run_id, room)
);

create table public.admins (
  user_id   uuid primary key references auth.users(id) on delete cascade,
  email     text not null,
  added_at  timestamptz not null default now()
);

alter table public.runs          enable row level security;
alter table public.run_rooms     enable row level security;
alter table public.room_settings enable row level security;
alter table public.admins        enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins a where a.user_id = (select auth.uid())) $$;

create policy runs_admin_select on public.runs for select to authenticated using ((select public.is_admin()));
create policy run_rooms_admin_select on public.run_rooms for select to authenticated using ((select public.is_admin()));
create policy room_settings_admin_select on public.room_settings for select to authenticated using ((select public.is_admin()));
create policy room_settings_admin_update on public.room_settings for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy admins_self_select on public.admins for select to authenticated using (user_id = (select auth.uid()));

revoke all on public.runs, public.run_rooms, public.room_settings, public.admins from anon, authenticated;
grant select (id, employee_id, full_name, game_version, started_at, finished_at, score, passed, rank, quiz_correct, quiz)
  on public.runs to authenticated;
grant select on public.run_rooms to authenticated;
grant select on public.room_settings to authenticated;
grant update (target_seconds, updated_at, updated_by) on public.room_settings to authenticated;
grant select on public.admins to authenticated;

create or replace function public.start_run(p_employee_id text, p_full_name text, p_game_version text default null)
returns json language plpgsql security definer set search_path = ''
as $$
declare r public.runs;
begin
  insert into public.runs (employee_id, full_name, game_version)
  values (btrim(p_employee_id), btrim(p_full_name), left(p_game_version, 20))
  returning * into r;
  return json_build_object('run_id', r.id, 'token', r.token);
end $$;

create or replace function public.save_room(
  p_run_id uuid, p_token uuid, p_room int, p_points int, p_max_points int,
  p_first_try boolean, p_wrong_answers int, p_hint_used boolean, p_auto_hint boolean, p_seconds int)
returns void language plpgsql security definer set search_path = ''
as $$
declare t text;
begin
  if not exists (select 1 from public.runs r where r.id = p_run_id and r.token = p_token
                 and r.finished_at is null and r.started_at > now() - interval '1 day') then
    raise exception 'invalid or closed run' using errcode = '22023';
  end if;
  select s.topic into t from public.room_settings s where s.room = p_room;
  if t is null then raise exception 'invalid room' using errcode = '22023'; end if;
  insert into public.run_rooms (run_id, room, topic, points, max_points, first_try, wrong_answers, hint_used, auto_hint, seconds)
  values (p_run_id, p_room, t, p_points, p_max_points, p_first_try, coalesce(p_wrong_answers, 0),
          coalesce(p_hint_used, false), coalesce(p_auto_hint, false), p_seconds)
  on conflict (run_id, room) do update set
    points = excluded.points, max_points = excluded.max_points, first_try = excluded.first_try,
    wrong_answers = excluded.wrong_answers, hint_used = excluded.hint_used, auto_hint = excluded.auto_hint,
    seconds = excluded.seconds, completed_at = now();
end $$;

create or replace function public.finish_run(
  p_run_id uuid, p_token uuid, p_score int, p_rank text, p_quiz_correct int, p_quiz jsonb)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  update public.runs r
     set finished_at = now(), score = p_score, passed = (p_score >= 146),
         rank = left(p_rank, 40), quiz_correct = p_quiz_correct, quiz = p_quiz
   where r.id = p_run_id and r.token = p_token and r.finished_at is null
     and r.started_at > now() - interval '1 day';
  if not found then raise exception 'invalid or closed run' using errcode = '22023'; end if;
end $$;

create or replace function public.get_room_targets()
returns table (room smallint, target_seconds int) language sql stable security definer set search_path = ''
as $$ select s.room, s.target_seconds from public.room_settings s order by s.room $$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
revoke execute on function public.start_run(text, text, text) from public;
revoke execute on function public.save_room(uuid, uuid, int, int, int, boolean, int, boolean, boolean, int) from public;
revoke execute on function public.finish_run(uuid, uuid, int, text, int, jsonb) from public;
revoke execute on function public.get_room_targets() from public;
grant execute on function public.start_run(text, text, text) to anon, authenticated;
grant execute on function public.save_room(uuid, uuid, int, int, int, boolean, int, boolean, boolean, int) to anon, authenticated;
grant execute on function public.finish_run(uuid, uuid, int, text, int, jsonb) to anon, authenticated;
grant execute on function public.get_room_targets() to anon, authenticated;
