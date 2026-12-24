import Link from "next/link";
import { Card } from "@/components/ui";
import { Shell } from "@/components/Shell";
import { getCategories, searchProducts } from "@/features/catalogue/data";
import { ProductGrid } from "@/features/catalogue/ui";

export default async function Home() {
  const [categories, { products }] = await Promise.all([getCategories(), searchProducts({})]);
  return (
    <Shell>
      <section className="rounded-2xl bg-profond p-8 text-white">
        <h1 className="max-w-md text-4xl">Le commerce halal, à portée de main.</h1>
        <p className="my-4">Bienvenue. Trouvez des commerçants près de chez vous.</p>
        <Link href="/catalogue" className="inline-block rounded-lg bg-or px-5 py-3 font-semibold text-anthracite">Voir les produits</Link>
      </section>
      <section>
        <h2 className="mb-3 text-2xl">Catégories</h2>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {categories.map((c) => <li key={c.id}><Link href={`/catalogue?categorie=${c.slug}`} className="block h-full rounded-xl bg-menthe p-4 font-semibold text-profond">{c.name}</Link></li>)}
        </ul>
      </section>
      <section>
        <h2 className="mb-3 text-2xl">Nouveaux produits</h2>
        <ProductGrid products={products} empty="Les premiers produits arrivent bientôt." />
      </section>
      <section className="grid gap-3 md:grid-cols-2">
        <Card>
          <h2 className="mb-2 text-xl">Comment commander</h2>
          <ol className="list-decimal space-y-1 pl-5"><li>Ajoutez des produits au panier.</li><li>Envoyez votre commande au commerçant sur WhatsApp.</li><li>Convenez avec lui du paiement et de la livraison.</li></ol>
        </Card>
        <Card>
          <h2 className="mb-2 text-xl">Devenir commerçant</h2>
          <p className="mb-3">Abonnement de 2 000 FCFA par mois, sans commission sur les ventes.</p>
          <Link href="/inscription" className="font-semibold text-profond underline">Créer ma boutique</Link>
        </Card>
      </section>
    </Shell>
  );
}
