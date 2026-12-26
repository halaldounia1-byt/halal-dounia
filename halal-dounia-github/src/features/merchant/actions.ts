"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getMerchant } from "./data";

export type State = { error?: string; message?: string };

const slug = (s: string) => `${s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60)}-${crypto.randomUUID().slice(0, 6)}`;

const storeSchema = z.object({
  name: z.string().trim().min(2, "Nom de boutique trop court").max(120),
  description: z.string().trim().max(1000),
  commune: z.string().trim().min(2, "Indiquez la commune").max(80),
  whatsapp: z.string().transform((v) => v.replace(/[\s.-]/g, "")).pipe(z.string().regex(/^(\+225|00225)?\d{10}$/, "Numéro WhatsApp à 10 chiffres attendu")),
});

export async function saveStore(_: State, form: FormData): Promise<State> {
  const parsed = storeSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { supabase, merchant, store } = await getMerchant();
  const { error } = store
    ? await supabase.from("stores").update(parsed.data).eq("id", store.id)
    : await supabase.from("stores").insert({ ...parsed.data, merchant_id: merchant.id, slug: slug(parsed.data.name) });
  if (error) return { error: "Enregistrement impossible." };
  revalidatePath("/commercant", "layout");
  return { message: "Boutique enregistrée." };
}

const productSchema = z.object({
  name: z.string().trim().min(2, "Nom trop court").max(120),
  category_id: z.uuid("Choisissez une catégorie"),
  price_fcfa: z.coerce.number().int("Prix sans décimales").positive("Prix invalide").max(100_000_000),
  description: z.string().trim().max(2000),
  conditions: z.string().trim().max(500),
  status: z.enum(["draft", "published", "archived"]),
});

export async function saveProduct(_: State, form: FormData): Promise<State> {
  const parsed = productSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { supabase, store } = await getMerchant();
  if (!store) return { error: "Créez d’abord votre boutique." };
  const values = { ...parsed.data, available: form.get("available") === "on" };
  const id = String(form.get("id") ?? "");
  const { data, error } = id
    ? await supabase.from("products").update(values).eq("id", id).eq("store_id", store.id).select("id").single()
    : await supabase.from("products").insert({ ...values, store_id: store.id, slug: slug(values.name) }).select("id").single();
  if (error) return { error: "Enregistrement impossible." };
  const prefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/catalogue/${store.id}/`;
  const photos = form.getAll("photo").map(String).filter((u) => u.startsWith(prefix)).slice(0, 5);
  if (photos.length) {
    await supabase.from("product_images").delete().eq("product_id", data.id);
    const { error: photoError } = await supabase.from("product_images").insert(photos.map((url, position) => ({ product_id: data.id, url, position })));
    if (photoError) return { error: "Produit enregistré, mais pas ses photos." };
  }
  redirect("/commercant/produits");
}

export async function setOrderStatus(form: FormData) {
  const { supabase } = await getMerchant();
  const { error } = await supabase.rpc("set_order_status", { p_order: String(form.get("id")), p_status: String(form.get("status")) });
  if (error) throw new Error("Statut non modifié");
  revalidatePath("/commercant/commandes");
}
