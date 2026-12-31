import Link from "next/link";
import { Search, User } from "lucide-react";
import { Logo } from "@/components/Logo";
import { CartLink } from "@/features/catalogue/cart";

const columns = [
  { title: "Acheter", links: [["/catalogue", "Tous les produits"], ["/panier", "Mon panier"], ["/inscription", "Créer un compte"]] },
  { title: "Vendre", links: [["/inscription?type=merchant", "Devenir commerçant"], ["/connexion", "Espace commerçant"]] },
];

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="bg-profond px-4 py-1 text-center text-sm font-semibold text-or">Commandez sur WhatsApp, directement chez le commerçant</div>
      <header className="sticky top-0 z-10 border-b-2 border-or bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
          <Link href="/" className="mr-auto"><Logo className="h-auto w-32" /></Link>
          <form action="/catalogue" className="order-last flex w-full gap-2 md:order-none md:w-auto md:flex-1">
            <input name="q" aria-label="Rechercher" placeholder="Cherchez un produit ou une boutique" className="min-h-11 w-full rounded-lg border border-gris/40 px-3" />
            <button aria-label="Rechercher" className="rounded-lg bg-vert px-4 text-white"><Search size={20} /></button>
          </form>
          <Link href="/connexion" className="flex items-center gap-1 font-semibold text-profond"><User size={20} />Connexion</Link>
          <CartLink />
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 p-3 md:p-4">{children}</main>
      <footer className="mt-10 bg-profond text-white">
        <div className="mx-auto grid max-w-6xl gap-6 p-6 md:grid-cols-3">
          <div><p className="text-lg font-bold text-or">Halal Dounia</p><p>Le commerce halal, à portée de main.</p></div>
          {columns.map((c) => (
            <nav key={c.title}><p className="font-bold text-or">{c.title}</p>{c.links.map(([href, label]) => <Link key={label} href={href} className="block py-1">{label}</Link>)}</nav>
          ))}
        </div>
        <p className="border-t border-white/20 p-4 text-center text-sm">Paiement et livraison sont organisés directement avec le commerçant.</p>
      </footer>
    </>
  );
}
