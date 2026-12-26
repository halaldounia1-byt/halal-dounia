import Link from "next/link";
import { Badge, Card } from "@/components/ui";
import { getMerchant } from "@/features/merchant/data";

const labels: Record<string, string> = { pending: "Compte en attente de validation", approved: "Compte validé", rejected: "Inscription refusée", suspended: "Compte suspendu" };

export default async function Page() {
  const { supabase, merchant, store } = await getMerchant();
  const count = async (table: "products" | "orders") => store ? (await supabase.from(table).select("id", { count: "exact", head: true }).eq("store_id", store.id)).count ?? 0 : 0;
  const [products, orders] = await Promise.all([count("products"), count("orders")]);
  return (
    <>
      <h1 className="text-2xl text-profond">Bonjour, {merchant.business_name}</h1>
      <Badge>{labels[merchant.status]}</Badge>
      <div className="grid grid-cols-2 gap-3">
        <Card><p className="text-3xl font-bold">{products}</p>Produits</Card>
        <Card><p className="text-3xl font-bold">{orders}</p>Commandes reçues</Card>
      </div>
      {!store && <Card><Link href="/commercant/boutique" className="underline">Commencez par créer votre boutique</Link></Card>}
    </>
  );
}
