import Link from "next/link";
import { redirect } from "next/navigation";
import { Button, Card } from "@/components/ui";
import { signOut } from "@/features/auth/actions";
import { requireRole } from "@/features/auth/session";

export default async function Page() {
  const { user, role } = await requireRole("client", "merchant", "admin", "super_admin");
  if (role === "merchant") redirect("/commercant");
  if (role !== "client") redirect("/admin");
  return (
    <main className="mx-auto max-w-md p-4">
      <Card>
        <h1 className="text-2xl text-profond">Mon compte</h1>
        <p className="my-3 break-all">{user.email}</p>
        <Link href="/" className="mb-3 block underline">Retour à l’accueil</Link>
        <form action={signOut}><Button type="submit" variant="secondaire">Se déconnecter</Button></form>
      </Card>
    </main>
  );
}
