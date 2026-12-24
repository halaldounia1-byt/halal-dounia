import Link from "next/link";
import { Logo } from "@/components/Logo";
import { CartLink } from "@/features/catalogue/cart";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-brume bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-5 gap-y-3 p-4">
          <Link href="/" className="mr-auto"><Logo className="h-auto w-36" /></Link>
          <CartLink />
          <Link href="/connexion" className="font-semibold text-profond">Connexion</Link>
          <form action="/catalogue" className="flex w-full gap-2">
            <input name="q" aria-label="Rechercher" placeholder="Un produit ou une boutique" className="min-h-11 w-full rounded-lg border border-gris/40 px-3" />
            <button className="rounded-lg bg-vert px-4 font-semibold text-white">Chercher</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-5xl space-y-8 p-4">{children}</main>
      <footer className="mt-10 bg-profond p-6 text-center text-white">
        <p className="font-semibold">Le commerce halal, à portée de main.</p>
        <p className="mt-2 text-sm">Paiement et livraison sont organisés directement avec le commerçant.</p>
      </footer>
    </>
  );
}
