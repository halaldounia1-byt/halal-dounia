import Link from "next/link";
import { Logo } from "@/components/Logo";
import { signOut } from "@/features/auth/actions";

const links = [["/commercant", "Tableau de bord"], ["/commercant/boutique", "Ma boutique"], ["/commercant/produits", "Mes produits"], ["/commercant/commandes", "Mes commandes"]];

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-profond p-4 text-white md:w-60">
        <Logo variant="vert" className="mb-4 h-auto w-28" />
        <nav className="flex flex-wrap gap-3 font-semibold md:flex-col">
          {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
          <form action={signOut}><button className="underline">Se déconnecter</button></form>
        </nav>
      </aside>
      <main className="w-full max-w-3xl space-y-4 p-4">{children}</main>
    </div>
  );
}
