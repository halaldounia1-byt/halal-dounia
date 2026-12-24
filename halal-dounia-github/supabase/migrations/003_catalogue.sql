create table public.categories (
  id uuid primary key default gen_random_uuid(), parent_id uuid references public.categories on delete restrict,
  name text not null, slug text not null unique, position int not null default 0, is_active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(), merchant_id uuid not null unique references public.merchant_profiles on delete restrict,
  starts_at date not null, ends_at date not null check (ends_at >= starts_at),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.stores (
  id uuid primary key default gen_random_uuid(), merchant_id uuid not null unique references public.merchant_profiles on delete restrict,
  name text not null, slug text not null unique, description text not null default '', commune text not null,
  whatsapp text not null, logo_url text, banner_url text, is_active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.products (
  id uuid primary key default gen_random_uuid(), store_id uuid not null references public.stores on delete restrict,
  category_id uuid not null references public.categories on delete restrict,
  name text not null, slug text not null unique, description text not null default '', conditions text,
  price_fcfa int not null check (price_fcfa > 0), available boolean not null default true,
  status text not null default 'draft' check (status in ('draft','pending','published','rejected','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.product_images (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products on delete cascade,
  url text not null, position int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index on public.products (store_id);
create index on public.products (category_id, status);
create index on public.product_images (product_id);
do $$ declare t text; begin
  foreach t in array array['categories','subscriptions','stores','products','product_images'] loop
    execute format('create trigger touch before update on public.%I for each row execute function private.touch()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;
-- Visible : commerçant validé, boutique active, abonnement actif ou dans les 7 jours de grâce.
create function private.store_is_public(sid uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.stores s
    join public.merchant_profiles m on m.id = s.merchant_id and m.status = 'approved'
    join public.subscriptions a on a.merchant_id = m.id and a.starts_at <= current_date and a.ends_at + 7 >= current_date
    where s.id = sid and s.is_active) $$;
revoke execute on function private.store_is_public(uuid) from public;
grant usage on schema private to anon;
grant execute on function private.store_is_public(uuid) to anon, authenticated;
grant select on public.categories, public.stores, public.products, public.product_images to anon, authenticated;
grant select on public.subscriptions to authenticated;
create policy lire on public.categories for select to anon, authenticated using (is_active);
create policy lire on public.stores for select to anon, authenticated using (private.store_is_public(id));
create policy lire on public.products for select to anon, authenticated using (status = 'published' and private.store_is_public(store_id));
create policy lire on public.product_images for select to anon, authenticated using (exists (select 1 from public.products p where p.id = product_id));
create policy lire on public.subscriptions for select to authenticated using (
  exists (select 1 from public.merchant_profiles m where m.id = merchant_id and m.user_id = (select auth.uid())) or (select private.is_admin()));
insert into public.categories (position, slug, name) values
 (1,'viandes-volailles','Viandes et volailles'),(2,'boucherie','Boucherie'),(3,'poissons','Poissons et fruits de mer'),
 (4,'alimentation','Alimentation et épicerie'),(5,'fruits-legumes','Fruits et légumes'),(6,'mode','Mode et habillement'),
 (7,'articles-islamiques','Articles islamiques'),(8,'parfumerie','Parfumerie et cosmétiques'),(9,'chaussures','Chaussures et accessoires'),
 (10,'maison','Maison et décoration'),(11,'autres','Autres produits halal');
