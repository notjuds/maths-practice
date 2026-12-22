-- =====================================================================
-- Maths practice: database setup for accounts, scores and groups.
-- Paste this whole file into Supabase > SQL Editor > New query > Run.
-- It is safe to run more than once.
-- =====================================================================

-- ---------- 1. Profiles: the name shown on leaderboards ----------
-- (Emails are never shown to other players. Supabase keeps them in auth.users.)
create table if not exists public.profiles (
  id         uuid primary key references auth.users on delete cascade,
  username   text not null check (char_length(username) between 3 and 20),
  created_at timestamptz not null default now()
);

-- Make a profile automatically when someone signs up, using the
-- display name they typed (sent from the page as "username").
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username)
  values (new.id, left(coalesce(nullif(trim(new.raw_user_meta_data->>'username'), ''), 'Player'), 20));
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- 2. Scores: one row per finished round ----------
create table if not exists public.scores (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  level      text not null check (level in ('y7','y8','y9','y10','y11')),
  score      int  not null check (score between 0 and 150),  -- 150 in a minute is already superhuman
  created_at timestamptz not null default now()
);
create index if not exists scores_level_score on public.scores (level, score desc);

-- ---------- 3. Groups and who is in them ----------
create table if not exists public.groups (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 40),
  invite_code text not null unique default substr(md5(random()::text || clock_timestamp()::text), 1, 10),
  owner       uuid not null default auth.uid() references auth.users on delete cascade,
  created_at  timestamptz not null default now()
);

create table if not exists public.group_members (
  group_id  uuid references public.groups on delete cascade,
  user_id   uuid references auth.users on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

-- ---------- 4. Row Level Security: who may read and write what ----------
-- With RLS on, the public key in the web page can only do what these rules allow.
alter table public.profiles      enable row level security;
alter table public.scores        enable row level security;
alter table public.groups        enable row level security;
alter table public.group_members enable row level security;

-- Is the signed-in user in this group? (security definer avoids rules checking themselves forever)
create or replace function public.is_member(gid uuid)
returns boolean language sql security definer stable set search_path = public as $$
  select exists (select 1 from group_members where group_id = gid and user_id = auth.uid());
$$;

drop policy if exists "read own profile"    on public.profiles;
drop policy if exists "update own profile"  on public.profiles;
create policy "read own profile"   on public.profiles for select using (id = auth.uid());
create policy "update own profile" on public.profiles for update using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists "add own scores"  on public.scores;
drop policy if exists "read own scores" on public.scores;
create policy "add own scores"  on public.scores for insert to authenticated with check (user_id = auth.uid());
create policy "read own scores" on public.scores for select using (user_id = auth.uid());

drop policy if exists "members read groups" on public.groups;
create policy "members read groups" on public.groups for select using (public.is_member(id));

drop policy if exists "members read members" on public.group_members;
create policy "members read members" on public.group_members for select using (public.is_member(group_id));
-- No insert/update/delete rules: groups are only changed through the functions below.

-- ---------- 5. Functions the web page calls ----------

-- Make a group and join it. Returns the invite code.
create or replace function public.create_group(group_name text)
returns text language plpgsql security definer set search_path = public as $$
declare g groups;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  insert into groups (name, owner) values (trim(group_name), auth.uid()) returning * into g;
  insert into group_members (group_id, user_id) values (g.id, auth.uid());
  return g.invite_code;
end $$;

-- Join a group from an invite link. Returns the group's name.
create or replace function public.join_group(code text)
returns text language plpgsql security definer set search_path = public as $$
declare g groups;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  select * into g from groups where invite_code = code;
  if g.id is null then raise exception 'That invite link is not valid'; end if;
  insert into group_members (group_id, user_id) values (g.id, auth.uid()) on conflict do nothing;
  return g.name;
end $$;

-- Leave a group.
create or replace function public.leave_group(gid uuid)
returns void language sql security definer set search_path = public as $$
  delete from group_members where group_id = gid and user_id = auth.uid();
$$;

-- The groups I'm in, with their invite codes.
create or replace function public.my_groups()
returns table (id uuid, name text, invite_code text, members bigint)
language sql security definer stable set search_path = public as $$
  select g.id, g.name, g.invite_code, (select count(*) from group_members m2 where m2.group_id = g.id)
  from groups g join group_members m on m.group_id = g.id
  where m.user_id = auth.uid()
  order by g.created_at;
$$;

-- Leaderboard: each player's best score for one level, top 50, for ONE
-- private group. There is no worldwide board: you must name a group, and
-- you must be a member of it.
drop function if exists public.leaderboard(text, uuid);
create function public.leaderboard(lvl text, gid uuid)
returns table (rank bigint, username text, best int, is_me boolean)
language plpgsql security definer stable set search_path = public as $$
begin
  if gid is null or not public.is_member(gid) then
    raise exception 'You are not in that group';
  end if;
  return query
    select rank() over (order by b.best desc), p.username, b.best, b.user_id = auth.uid()
    from (
      select s.user_id, max(s.score) as best
      from scores s
      where s.level = lvl
        and s.user_id in (select user_id from group_members where group_id = gid)
      group by s.user_id
    ) b
    join profiles p on p.id = b.user_id
    order by b.best desc, p.username
    limit 50;
end $$;

grant execute on function public.create_group(text), public.join_group(text), public.leave_group(uuid),
  public.my_groups() to authenticated;
revoke execute on function public.leaderboard(text, uuid) from public, anon;
grant execute on function public.leaderboard(text, uuid) to authenticated;
