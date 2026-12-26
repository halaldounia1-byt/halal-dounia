import Link from "next/link";
import { Card } from "@/components/ui";
import { getMerchant } from "@/features/merchant/data";
import { StoreForm } from "@/features/merchant/forms";

export default async function Page() {
  const { merchant, store } = await getMerchant();
  return (
    <>
      <h1 className="text-2xl text-profond">Ma boutique</h1>
      <Card><StoreForm initial={store ?? { name: merchant.business_name, commune: merchant.commune, description: "", whatsapp: "" }} /></Card>
      {store && <Link href={`/boutique/${store.slug}`} className="underline">Aperçu de la boutique</Link>}
    </>
  );
}
