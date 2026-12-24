import Image from "next/image";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { searchProducts } from "@/features/catalogue/data";
import { ProductGrid } from "@/features/catalogue/ui";
import { createClient } from "@/lib/supabase/server";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { data: store } = await (await createClient()).from("stores").select("*").eq("slug", slug).maybeSingle();
  if (!store) notFound();
  const { products } = await searchProducts({ boutique: slug });
  return (
    <Shell>
      <header className="space-y-2">
        {store.banner_url && <Image src={store.banner_url} alt="" width={1200} height={400} unoptimized className="h-40 w-full rounded-xl object-cover" />}
        {store.logo_url && <Image src={store.logo_url} alt="" width={80} height={80} unoptimized className="size-20 rounded-full object-cover" />}
        <h1 className="text-3xl text-profond">{store.name}</h1>
        <p>{store.description}</p>
        <p className="text-gris">{store.commune}. WhatsApp : {store.whatsapp}</p>
      </header>
      <ProductGrid products={products} empty="Cette boutique n’a pas encore de produit publié." />
    </Shell>
  );
}
