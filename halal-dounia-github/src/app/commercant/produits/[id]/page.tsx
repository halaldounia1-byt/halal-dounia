import { notFound } from "next/navigation";
import { Card } from "@/components/ui";
import { getCategories } from "@/features/catalogue/data";
import { getMerchant } from "@/features/merchant/data";
import { ProductForm } from "@/features/merchant/forms";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, store } = await getMerchant();
  if (!store) notFound();
  const { data: p } = await supabase.from("products").select("*").eq("id", id).eq("store_id", store.id).maybeSingle();
  if (!p) notFound();
  const initial = { id: p.id, name: p.name, category_id: p.category_id, price_fcfa: String(p.price_fcfa), description: p.description, conditions: p.conditions ?? "", status: ["draft", "archived"].includes(p.status) ? p.status : "published" };
  return (
    <>
      <h1 className="text-2xl text-profond">Modifier le produit</h1>
      <Card><ProductForm storeId={store.id} categories={await getCategories()} initial={initial} available={p.available} /></Card>
    </>
  );
}
