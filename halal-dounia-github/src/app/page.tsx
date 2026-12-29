import Link from "next/link";
import { MapPin, MessageCircle, Store } from "lucide-react";
import { Shell } from "@/components/Shell";
import { Slideshow } from "@/components/Slideshow";
import { getCategories, searchProducts } from "@/features/catalogue/data";
import { CategoryIcon } from "@/features/catalogue/icons";
import { ProductGrid } from "@/features/catalogue/ui";

const communes = ["Abobo", "Adjamé", "Attécoubé", "Cocody", "Koumassi", "Marcory", "Plateau", "Port-Bouët", "Treichville", "Yopougon"];

function Block({ title, href, children }: { title: string; href?: string; children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-xl bg-white">
      <div className="flex items-center justify-between gap-3 bg-profond px-4 py-3 text-white">
        <h2 className="text-lg">{title}</h2>
        {href && <Link href={href} className="text-sm font-semibold text-or">Voir tout</Link>}
      </div>
      <div className="p-3">{children}</div>
    </section>
  );
}

export default async function Home() {
  const [categories, { products }] = await Promise.all([getCategories(), searchProducts({})]);
  const byCategory = categories.map((c) => ({ ...c, products: products.filter((p) => p.category_id === c.id).slice(0, 4) })).filter((c) => c.products.length);
  return (
    <Shell>
      <div className="grid gap-3 lg:grid-cols-[230px_minmax(0,1fr)_200px]">
        <nav aria-label="Catégories" className="hidden rounded-xl bg-white py-2 lg:block">
          {categories.map((c) => <Link key={c.id} href={`/catalogue?categorie=${c.slug}`} className="flex items-center gap-3 px-4 py-1.5 text-sm hover:bg-menthe hover:text-profond"><CategoryIcon slug={c.slug} size={18} />{c.name}</Link>)}
        </nav>
        <Slideshow />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
          <Link href="/inscription" className="rounded-xl bg-white p-4"><Store className="text-vert" /><p className="mt-2 font-bold">Vendez ici</p><p className="text-sm text-gris">2 000 FCFA par mois, sans commission.</p></Link>
          <div className="rounded-xl bg-menthe p-4"><MessageCircle className="text-vert" /><p className="mt-2 font-bold">Simple et direct</p><p className="text-sm text-gris">Panier, puis message WhatsApp au commerçant.</p></div>
        </div>
      </div>

      <ul aria-label="Catégories" className="flex gap-3 overflow-x-auto pb-2 lg:hidden">
        {categories.map((c) => (
          <li key={c.id} className="w-20 shrink-0 text-center text-xs">
            <Link href={`/catalogue?categorie=${c.slug}`}><span className="mx-auto mb-1 grid size-16 place-items-center rounded-full bg-menthe text-profond"><CategoryIcon slug={c.slug} size={28} /></span>{c.name}</Link>
          </li>
        ))}
      </ul>

      <section className="rounded-xl border border-or bg-white p-4">
        <h2 className="mb-3 flex items-center gap-2 text-lg text-profond"><MapPin size={20} />Près de chez vous</h2>
        <div className="flex flex-wrap gap-2">
          {communes.map((c) => <Link key={c} href={`/catalogue?commune=${encodeURIComponent(c)}`} className="rounded-full bg-menthe px-4 py-2 text-sm font-semibold text-profond">{c}</Link>)}
        </div>
      </section>

      <Block title="Nouveautés" href="/catalogue"><ProductGrid products={products.slice(0, 8)} empty="Les premiers produits arrivent bientôt." /></Block>
      {byCategory.map((c) => <Block key={c.id} title={c.name} href={`/catalogue?categorie=${c.slug}`}><ProductGrid products={c.products} empty="" /></Block>)}
    </Shell>
  );
}
