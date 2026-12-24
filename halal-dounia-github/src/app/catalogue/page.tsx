import Link from "next/link";
import { Shell } from "@/components/Shell";
import { Card } from "@/components/ui";
import { getCategories, PAGE_SIZE, searchProducts, type Filters } from "@/features/catalogue/data";
import { ProductGrid } from "@/features/catalogue/ui";

export const metadata = { title: "Catalogue" };
const input = "min-h-11 w-full rounded-lg border border-gris/40 bg-white px-3";

export default async function Page({ searchParams }: { searchParams: Promise<Filters> }) {
  const f = await searchParams;
  const [categories, result] = await Promise.all([getCategories(), searchProducts(f)]);
  const link = (page: number) => `/catalogue?${new URLSearchParams({ ...(f as Record<string, string>), page: String(page) })}`;
  return (
    <Shell>
      <h1 className="text-3xl text-profond">Catalogue</h1>
      <details className="rounded-xl border border-brume bg-white p-4">
        <summary className="font-semibold">Filtres</summary>
        <form className="mt-3 grid gap-3 md:grid-cols-3">
          {f.q && <input type="hidden" name="q" value={f.q} />}
          {f.boutique && <input type="hidden" name="boutique" value={f.boutique} />}
          <select name="categorie" aria-label="Catégorie" defaultValue={f.categorie ?? ""} className={input}>
            <option value="">Toutes les catégories</option>
            {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
          <input name="min" type="number" min="0" aria-label="Prix minimum" placeholder="Prix minimum" defaultValue={f.min} className={input} />
          <input name="max" type="number" min="0" aria-label="Prix maximum" placeholder="Prix maximum" defaultValue={f.max} className={input} />
          <input name="commune" aria-label="Commune" placeholder="Commune" defaultValue={f.commune} className={input} />
          <label className="flex items-center gap-2"><input type="checkbox" name="dispo" value="1" defaultChecked={!!f.dispo} /> Disponibles seulement</label>
          <button className="min-h-11 rounded-lg bg-vert font-semibold text-white">Appliquer</button>
        </form>
      </details>
      {result.stores.length > 0 && <Card>Boutiques : {result.stores.map((s) => <Link key={s.slug} href={`/boutique/${s.slug}`} className="mr-3 underline">{s.name}</Link>)}</Card>}
      {result.failed ? <Card>Le catalogue ne répond pas. Actualisez la page.</Card> : <ProductGrid products={result.products} empty="Aucun produit ne correspond à votre recherche." />}
      <nav className="flex justify-between font-semibold text-profond">
        {result.page > 1 ? <Link href={link(result.page - 1)}>Page précédente</Link> : <span />}
        {result.page * PAGE_SIZE < result.count && <Link href={link(result.page + 1)}>Page suivante</Link>}
      </nav>
    </Shell>
  );
}
