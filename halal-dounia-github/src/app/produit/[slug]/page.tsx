import Link from "next/link";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { Badge } from "@/components/ui";
import { fcfa, searchProducts, PRODUCT, type Product } from "@/features/catalogue/data";
import { AddToCart } from "@/features/catalogue/cart";
import { Photo, ProductGrid } from "@/features/catalogue/ui";
import { createClient } from "@/lib/supabase/server";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { data } = await (await createClient()).from("products").select(`${PRODUCT}, categories(name)`).eq("slug", slug).eq("status", "published").maybeSingle();
  if (!data) notFound();
  const p = data as unknown as Product & { categories: { name: string } };
  const others = (await searchProducts({ boutique: p.stores.slug })).products.filter((o) => o.id !== p.id).slice(0, 4);
  return (
    <Shell>
      <article className="grid gap-6 md:grid-cols-2">
        <Photo product={p} />
        <div className="space-y-3">
          <h1 className="text-3xl">{p.name}</h1>
          <p className="text-2xl font-bold text-profond">{fcfa(p.price_fcfa)}</p>
          <Badge alerte={!p.available}>{p.available ? "Disponible" : "Indisponible"}</Badge>
          <p className="text-sm text-gris">{p.categories.name}. Déclaré halal par le commerçant.</p>
          <p className="whitespace-pre-line">{p.description}</p>
          {p.conditions && <p>Conditions : {p.conditions}</p>}
          <p><Link href={`/boutique/${p.stores.slug}`} className="font-semibold underline">{p.stores.name}</Link>, {p.stores.commune}</p>
          {p.available && <AddToCart item={{ id: p.id, name: p.name, price: p.price_fcfa, store: p.store_id, storeName: p.stores.name }} />}
          <p className="rounded-lg bg-menthe p-3 text-sm">Le paiement et la livraison sont organisés directement entre vous et le commerçant.</p>
        </div>
      </article>
      {others.length > 0 && <section><h2 className="mb-3 text-xl">De la même boutique</h2><ProductGrid products={others} empty="" /></section>}
    </Shell>
  );
}
