create sequence public.order_number_seq;
create table public.customers (
  id uuid primary key default gen_random_uuid(), store_id uuid not null references public.stores on delete restrict,
  full_name text not null, phone text not null, commune text not null, notes text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique (store_id, phone));
create table public.orders (
  id uuid primary key default gen_random_uuid(), number text not null unique,
  store_id uuid not null references public.stores on delete restrict, customer_id uuid not null references public.customers on delete restrict,
  user_id uuid references auth.users on delete set null,
  customer_name text not null, customer_phone text not null, commune text not null, address text, instructions text,
  total_fcfa bigint not null default 0,
  status text not null default 'created' check (status in ('created','whatsapp_opened','pending','accepted','refused','completed','cancelled')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.order_items (
  id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders on delete restrict,
  product_id uuid references public.products on delete set null, product_name text not null,
  unit_price_fcfa int not null, quantity int not null check (quantity between 1 and 99),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index on public.orders (store_id, created_at desc);
create index on public.orders (customer_phone, created_at);
create index on public.order_items (order_id);
do $$ declare t text; begin
  foreach t in array array['customers','orders','order_items'] loop
    execute format('create trigger touch before update on public.%I for each row execute function private.touch()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;
revoke all on sequence public.order_number_seq from anon, authenticated;
create function private.owns_store(sid uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.stores s join public.merchant_profiles m on m.id = s.merchant_id where s.id = sid and m.user_id = (select auth.uid())) $$;
revoke execute on function private.owns_store(uuid) from public;
grant execute on function private.owns_store(uuid) to authenticated;
create policy lire on public.customers for select to authenticated using (private.owns_store(store_id) or private.is_admin());
create policy lire on public.orders for select to authenticated using (private.owns_store(store_id) or private.is_admin() or user_id = (select auth.uid()));
create policy lire on public.order_items for select to authenticated using (exists (select 1 from public.orders o where o.id = order_id));

create function public.create_order(p_store uuid, p_items jsonb, p_name text, p_phone text, p_commune text, p_address text default '', p_instructions text default '')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare digits text := regexp_replace(coalesce(p_phone,''), '\D', '', 'g'); tel text; n bigint; num text;
  cust uuid; oid uuid; total bigint; lines jsonb; wanted int; found int; wa text;
begin
  digits := regexp_replace(digits, '^(00225|225)(?=\d{10}$)', '');
  if digits !~ '^\d{10}$' then raise exception 'PHONE'; end if;
  tel := '+225' || digits;
  if char_length(trim(coalesce(p_name,''))) not between 2 and 120 or char_length(trim(coalesce(p_commune,''))) not between 2 and 80
     or char_length(coalesce(p_address,'')) > 200 or char_length(coalesce(p_instructions,'')) > 500 then raise exception 'FIELDS'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 50 then raise exception 'ITEMS'; end if;
  if not private.store_is_public(p_store) then raise exception 'STORE'; end if;
  perform pg_advisory_xact_lock(hashtext(p_store::text));
  if (select count(*) from public.orders where customer_phone = tel and created_at > now() - interval '10 minutes') >= 5
     or (select count(*) from public.orders where store_id = p_store and created_at > now() - interval '10 minutes') >= 40
  then raise exception 'LIMIT'; end if;
  select count(distinct i->>'id') into wanted from jsonb_array_elements(p_items) i;
  select count(*) into found from public.products p where p.store_id = p_store and p.status = 'published' and p.available
    and p.id in (select (i->>'id')::uuid from jsonb_array_elements(p_items) i);
  if found <> wanted or wanted <> jsonb_array_length(p_items) then raise exception 'ITEMS'; end if;
  insert into public.customers (store_id, full_name, phone, commune) values (p_store, trim(p_name), tel, trim(p_commune))
    on conflict (store_id, phone) do update set updated_at = now() returning id into cust;
  n := nextval('public.order_number_seq');
  num := 'HD-' || to_char(now(),'YYYY') || '-' || lpad(n::text, greatest(4, length(n::text)), '0');
  insert into public.orders (number, store_id, customer_id, user_id, customer_name, customer_phone, commune, address, instructions)
    values (num, p_store, cust, auth.uid(), trim(p_name), tel, trim(p_commune), nullif(trim(p_address),''), nullif(trim(p_instructions),'')) returning id into oid;
  insert into public.order_items (order_id, product_id, product_name, unit_price_fcfa, quantity)
    select oid, p.id, p.name, p.price_fcfa, (i->>'qty')::int from jsonb_array_elements(p_items) i join public.products p on p.id = (i->>'id')::uuid;
  select sum(unit_price_fcfa * quantity), jsonb_agg(jsonb_build_object('name', product_name, 'qty', quantity)) into total, lines from public.order_items where order_id = oid;
  update public.orders set total_fcfa = total where id = oid;
  select whatsapp into wa from public.stores where id = p_store;
  return jsonb_build_object('id', oid, 'number', num, 'whatsapp', wa, 'total', total, 'lines', lines, 'phone', tel);
end $$;
create function public.mark_whatsapp_opened(p_order uuid) returns void language sql security definer set search_path = '' as
$$ update public.orders set status = 'whatsapp_opened' where id = p_order and status = 'created' $$;
revoke execute on function public.create_order(uuid,jsonb,text,text,text,text,text), public.mark_whatsapp_opened(uuid) from public;
grant execute on function public.create_order(uuid,jsonb,text,text,text,text,text), public.mark_whatsapp_opened(uuid) to anon, authenticated;
