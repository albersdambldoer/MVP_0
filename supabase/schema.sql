-- Ambient Life — Supabase / Postgres schema (run in SQL editor or migrations)

create extension if not exists "uuid-ossp";

create type user_role as enum ('viewer', 'creator', 'admin');
create type plan_tier as enum ('free', 'premium');
create type video_status as enum ('pending', 'processing', 'approved', 'rejected');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text,
  role user_role not null default 'viewer',
  plan plan_tier not null default 'free',
  paypal_email text,
  updated_at timestamptz default now()
);

-- When a row is created in auth.users (sign-up), mirror it into public.profiles.
-- Sign-up only writes user_metadata to auth; it does not insert into public by itself.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta_role text;
  r user_role;
begin
  meta_role := lower(trim(coalesce(new.raw_user_meta_data->>'role', 'viewer')));
  r := case meta_role
    when 'creator' then 'creator'::user_role
    when 'admin' then 'admin'::user_role
    else 'viewer'::user_role
  end;

  insert into public.profiles (id, email, display_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    nullif(trim(coalesce(new.raw_user_meta_data->>'display_name', '')), ''),
    r
  )
  on conflict (id) do update
    set
      email = excluded.email,
      display_name = coalesce(excluded.display_name, public.profiles.display_name),
      role = excluded.role,
      updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create table public.categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique,
  description text,
  premium_only boolean not null default false,
  sort_order int not null default 0
);

create table public.videos (
  id uuid primary key default uuid_generate_v4(),
  creator_id uuid not null references public.profiles (id) on delete cascade,
  category_id uuid references public.categories (id) on delete set null,
  title text not null,
  description text,
  city text,
  country text,
  status video_status not null default 'pending',
  raw_url text,
  hls_url text,
  thumbnail_url text,
  duration_seconds int,
  rejection_reason text,
  view_count bigint not null default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.subscriptions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text,
  plan plan_tier not null,
  status text not null,
  expires_at timestamptz,
  created_at timestamptz default now()
);

create table public.favorites (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  video_id uuid not null references public.videos (id) on delete cascade,
  unique (user_id, video_id)
);

create table public.moderation_log (
  id uuid primary key default uuid_generate_v4(),
  video_id uuid not null references public.videos (id) on delete cascade,
  admin_id uuid not null references public.profiles (id) on delete set null,
  action text not null,
  reason text,
  created_at timestamptz default now()
);

create table public.feedback (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles (id) on delete set null,
  type text not null,
  subject text not null,
  message text not null,
  video_id uuid references public.videos (id) on delete set null,
  status text not null default 'open',
  created_at timestamptz default now()
);

create table public.video_ratings (
  id uuid primary key default uuid_generate_v4(),
  video_id uuid not null references public.videos(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  session_id text,
  rating smallint not null check (rating in (1, -1)),
  created_at timestamptz not null default now(),
  constraint one_rating_per_user unique (video_id, user_id),
  constraint one_rating_per_session unique (video_id, session_id)
);

alter table public.video_ratings enable row level security;

create policy "Anyone can rate"
  on public.video_ratings for insert with check (true);

create policy "Users can update own rating"
  on public.video_ratings for update using (
    auth.uid() = user_id or session_id is not null
  );

create policy "Ratings are publicly viewable"
  on public.video_ratings for select using (true);

create view public.video_rating_summary as
  select
    video_id,
    count(*) filter (where rating = 1) as positive_count,
    count(*) filter (where rating = -1) as negative_count,
    count(*) as total_count
  from public.video_ratings
  group by video_id;

-- Replace composite unique with partial unique indexes (Postgres allows many NULLs in uniqueness).
alter table public.video_ratings
  drop constraint if exists one_rating_per_user;
alter table public.video_ratings
  drop constraint if exists one_rating_per_session;
create unique index if not exists video_ratings_user_unique
  on public.video_ratings (video_id, user_id) where user_id is not null;
create unique index if not exists video_ratings_session_unique
  on public.video_ratings (video_id, session_id) where session_id is not null;

-- Called from API to increment public watch counts.
create or replace function public.increment_view_count(p_video_id uuid)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v bigint;
begin
  update public.videos
  set
    view_count = view_count + 1,
    updated_at = now()
  where id = p_video_id
  returning view_count into v;
  return coalesce(v, 0);
end;
$$;

revoke all on function public.increment_view_count(uuid) from public;
grant execute on function public.increment_view_count(uuid) to service_role, authenticated, anon;

-- Many-to-many: curated collections (categories) ↔ videos
create table public.collection_videos (
  id uuid primary key default uuid_generate_v4(),
  collection_id uuid not null references public.categories (id) on delete cascade,
  video_id uuid not null references public.videos (id) on delete cascade,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  unique (collection_id, video_id)
);

alter table public.collection_videos enable row level security;

create policy "Collection videos are publicly viewable"
  on public.collection_videos for select using (true);

create policy "Admins can manage collection videos"
  on public.collection_videos for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- Videos: public catalog + creator profile (own rows in any status)
alter table public.videos enable row level security;

create policy "Public can read approved videos"
  on public.videos for select
  using (status = 'approved');

create policy "Creators can read own videos"
  on public.videos for select
  using (auth.uid() = creator_id);

create policy "Creators can insert own videos"
  on public.videos for insert
  with check (auth.uid() = creator_id);

create policy "Admins can update any video"
  on public.videos for update
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );
