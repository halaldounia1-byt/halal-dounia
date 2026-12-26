alter table public.stores add column trusted boolean not null default false;
grant insert (merchant_id, name, slug, description, commune, whatsapp), update (name, description, commune, whatsapp) on public.stores to authenticated;
grant insert (store_id, category_id, name, slug, description, conditions, price_fcfa, available, status),
  update (category_id, name, description, conditions, price_fcfa, available, status) on public.products to authenticated;
grant insert (product_id, url, position), delete on public.product_images to authenticated;
create policy creer on public.stores for insert to authenticated with check (exists (select 1 from public.merchant_profiles m where m.id = merchant_id and m.user_id = (select auth.uid())));
create policy lire_proprio on public.stores for select to authenticated using (
  private.is_admin() or exists (select 1 from public.merchant_profiles m where m.id = merchant_id and m.user_id = (select auth.uid())));
create policy modifier on public.stores for update to authenticated using (private.owns_store(id)) with check (private.owns_store(id));
create policy lire_proprio on public.products for select to authenticated using (private.owns_store(store_id) or private.is_admin());
create policy creer on public.products for insert to authenticated with check (private.owns_store(store_id));
create policy modifier on public.products for update to authenticated using (private.owns_store(store_id)) with check (private.owns_store(store_id));
create policy ajouter on public.product_images for insert to authenticated with check (exists (select 1 from public.products p where p.id = product_id and private.owns_store(p.store_id)));
create policy retirer on public.product_images for delete to authenticated using (exists (select 1 from public.products p where p.id = product_id and private.owns_store(p.store_id)));
create function private.moderate_product() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status in ('published','rejected') and auth.uid() is not null and not private.is_admin()
     and not (new.status = 'published' and (select trusted from public.stores where id = new.store_id)) then
    new.status := 'pending';
  end if;
  return new;
end $$;
revoke execute on function private.moderate_product() from public;
create trigger moderate before insert or update on public.products for each row execute function private.moderate_product();
create function public.set_order_status(p_order uuid, p_status text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_status not in ('pending','accepted','refused','completed','cancelled') then raise exception 'STATUS'; end if;
  update public.orders set status = p_status where id = p_order and private.owns_store(store_id);
  if not found then raise exception 'FORBIDDEN'; end if;
end $$;
revoke execute on function public.set_order_status(uuid,text) from public, anon;
grant execute on function public.set_order_status(uuid,text) to authenticated;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('catalogue','catalogue',true,3145728,array['image/jpeg','image/png','image/webp']);
create policy catalogue_ajouter on storage.objects for insert to authenticated with check (
  bucket_id = 'catalogue' and exists (select 1 from public.stores s where s.id::text = (storage.foldername(name))[1] and private.owns_store(s.id)));
