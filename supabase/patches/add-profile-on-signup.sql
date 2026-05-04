-- Run this in Supabase → SQL Editor if your project already has public.profiles
-- but rows never appear after registration. It adds a trigger so each auth.users
-- insert creates (or updates) the matching public.profiles row.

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

-- Optional: backfill profiles for users created before this trigger existed.
-- Uncomment and run once if auth.users has rows but public.profiles is empty.
/*
insert into public.profiles (id, email, display_name, role)
select
  u.id,
  coalesce(u.email, ''),
  nullif(trim(coalesce(u.raw_user_meta_data->>'display_name', '')), ''),
  case lower(trim(coalesce(u.raw_user_meta_data->>'role', 'viewer')))
    when 'creator' then 'creator'::user_role
    when 'admin' then 'admin'::user_role
    else 'viewer'::user_role
  end
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id)
on conflict (id) do nothing;
*/
