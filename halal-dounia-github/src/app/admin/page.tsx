import { Button, Card } from "@/components/ui";
import { signOut } from "@/features/auth/actions";
import { requireRole } from "@/features/auth/session";

export default async function Page() {
  const { supabase } = await requireRole("admin", "super_admin");
  const { data } = await supabase.from("merchant_profiles").select("id, business_name, commune, status").order("created_at", { ascending: false }).limit(50);
  return (
    <main className="mx-auto max-w-xl space-y-3 p-4">
      <h1 className="text-2xl text-profond">Inscriptions commerçants</h1>
      {!data?.length && <Card>Aucune inscription pour le moment.</Card>}
      {data?.map((m) => (
        <Card key={m.id}>{m.business_name}, {m.commune} ({m.status === "pending" ? "en attente" : m.status})</Card>
      ))}
      <form action={signOut}><Button type="submit" variant="secondaire">Se déconnecter</Button></form>
    </main>
  );
}
