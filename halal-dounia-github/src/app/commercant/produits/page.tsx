import Link from "next/link";
import { Card } from "@/components/ui";
import { fcfa, getCategories } from "@/features/catalogue/data";
import { getMerchant } from "@/features/merchant/data";
import { ProductForm } from "@/features/merchant/forms";

const labels: Record<string, string> = { draft: "Brouillon", pending: "En attente de validation", published: "Publié", rejected: "Refusé", archived: "Archivé" };

export default async function Page() {
  const { supabase, store } = await getMerchant();
  if (!store) return <Card><Link href="/commercant/boutique" className="underline">Créez d’abord votre boutique</Link></Card>;
  const [categories, { data }] = await Promise.all([getCategories(), supabase.from("products").select("id, name, price_fcfa, status").eq("store_id", store.id).order("created_at", { ascending: false })]);
  return (
    <>
      <h1 className="text-2xl text-profond">Mes produits</h1>
      {!data?.length && <Card>Aucun produit pour le moment.</Card>}
      {data?.map((p) => <Card key={p.id}><Link href={`/commercant/produits/${p.id}`} className="font-semibold underline">{p.name}</Link>, {fcfa(p.price_fcfa)} ({labels[p.status]})</Card>)}
      <h2 className="text-xl">Ajouter un produit</h2>
      <Card><ProductForm storeId={store.id} categories={categories} initial={{}} /></Card>
    </>
  );
}
