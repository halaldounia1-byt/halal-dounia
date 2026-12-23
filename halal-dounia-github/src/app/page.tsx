import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-6 p-6 text-center">
      <Logo variant="vertical" className="h-auto w-64" />
      <h1 className="text-3xl text-profond">Le commerce halal, à portée de main.</h1>
      <p className="text-gris">La marketplace est en préparation.</p>
      <nav className="flex gap-6 font-semibold text-profond underline">
        <Link href="/inscription">Créer un compte</Link>
        <Link href="/connexion">Se connecter</Link>
      </nav>
    </main>
  );
}
