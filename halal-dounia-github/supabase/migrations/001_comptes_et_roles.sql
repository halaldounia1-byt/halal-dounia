create schema if not exists private;
create type public.app_role as enum ('client','merchant','admin','super_admin');
create type public.merchant_status as enum ('pending','approved','rejected','suspended');

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  phone text check (char_length(phone) <= 20),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.user_roles (
  user_id uuid primary key references public.profiles on delete cascade,
  role public.app_role not null default 'client',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.merchant_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles on delete restrict,
  business_name text not null check (char_length(business_name) between 2 and 120),
  commune text not null check (char_length(commune) between 2 and 80),
  status public.merchant_status not null default 'pending',
  rejection_reason text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());

create function private.touch() returns trigger language plpgsql set search_path = '' as
$$ begin new.updated_at = now(); return new; end $$;
create trigger touch before update on public.profiles for each row execute function private.touch();
create trigger touch before update on public.user_roles for each row execute function private.touch();
create trigger touch before update on public.merchant_profiles for each row execute function private.touch();

create function private.new_user() returns trigger language plpgsql security definer set search_path = '' as $$
declare m jsonb := coalesce(new.raw_user_meta_data,'{}'::jsonb);
        merchant boolean := coalesce(m->>'account_type','') = 'merchant';
begin
  insert into public.profiles (id, full_name, phone) values (new.id, left(coalesce(m->>'full_name',''),120), left(m->>'phone',20));
  insert into public.user_roles (user_id, role) values (new.id, case when merchant then 'merchant' else 'client' end::public.app_role);
  if merchant then
    insert into public.merchant_profiles (user_id, business_name, commune) values (new.id, m->>'business_name', m->>'commune');
  end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function private.new_user();

create function private.is_admin() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.user_roles where user_id = (select auth.uid()) and role in ('admin','super_admin')) $$;
revoke execute on all functions in schema private from public;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.merchant_profiles enable row level security;

revoke all on public.profiles, public.user_roles, public.merchant_profiles from anon, authenticated;
grant select on public.profiles, public.user_roles, public.merchant_profiles to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;
grant update (business_name, commune) on public.merchant_profiles to authenticated;
grant all on public.profiles, public.user_roles, public.merchant_profiles to service_role;

create policy lire on public.profiles for select to authenticated using (id = (select auth.uid()) or (select private.is_admin()));
create policy modifier on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy lire on public.user_roles for select to authenticated using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy lire on public.merchant_profiles for select to authenticated using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy modifier on public.merchant_profiles for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
