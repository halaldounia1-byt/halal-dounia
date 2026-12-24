import { createClient } from "@/lib/supabase/server";

export type Product = {
  id: string; slug: string; name: string; price_fcfa: number; available: boolean;
  description: string; conditions: string | null; store_id: string; category_id: string;
  stores: { name: string; slug: string; commune: string };
  product_images: { url: string; position: number }[];
};
export const PRODUCT = "*, stores!inner(name, slug, commune), product_images(url, position)";
export const PAGE_SIZE = 12;
export const fcfa = (n: number) => `${n.toLocaleString("fr-FR")} FCFA`;

export async function getCategories() {
  const { data } = await (await createClient()).from("categories").select("id, name, slug").is("parent_id", null).order("position");
  return data ?? [];
}

export type Filters = { q?: string; categorie?: string; min?: string; max?: string; commune?: string; dispo?: string; boutique?: string; page?: string };

export async function searchProducts(f: Filters) {
  const supabase = await createClient();
  const page = Math.max(1, Number(f.page) || 1);
  const like = (s: string) => `%${s.slice(0, 80).replace(/[\\%_]/g, "\\$&")}%`;
  let query = supabase.from("products").select(PRODUCT, { count: "exact" }).eq("status", "published");
  if (f.q) query = query.ilike("name", like(f.q));
  if (f.categorie) {
    const category = (await getCategories()).find((c) => c.slug === f.categorie);
    if (category) query = query.eq("category_id", category.id);
  }
  if (Number(f.min) > 0) query = query.gte("price_fcfa", Math.floor(Number(f.min)));
  if (Number(f.max) > 0) query = query.lte("price_fcfa", Math.floor(Number(f.max)));
  if (f.commune) query = query.ilike("stores.commune", like(f.commune));
  if (f.boutique) query = query.eq("stores.slug", f.boutique);
  if (f.dispo) query = query.eq("available", true);
  const { data, count, error } = await query.order("created_at", { ascending: false }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  const stores = f.q ? (await supabase.from("stores").select("name, slug, commune").ilike("name", like(f.q)).limit(6)).data ?? [] : [];
  return { products: (data ?? []) as unknown as Product[], count: count ?? 0, page, stores, failed: !!error };
}
