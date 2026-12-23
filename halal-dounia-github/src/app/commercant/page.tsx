import { Badge, Button, Card } from "@/components/ui";
import { signOut } from "@/features/auth/actions";
import { requireRole } from "@/features/auth/session";

const labels: Record<string, string> = { pending: "En attente de validation", approved: "Compte validé", rejected: "Inscription refusée", suspended: "Compte suspendu" };

export default async function Page() {
  const { supabase, user } = await requireRole("merchant");
  const { data } = await supabase.from("merchant_profiles").select("business_name, commune, status").eq("user_id", user.id).single();
  return (
    <main className="mx-auto max-w-md p-4">
      <Card className="space-y-3">
        <h1 className="text-2xl text-profond">{data?.business_name}</h1>
        <p>{data?.commune}</p>
        {data && <Badge alerte={data.status !== "approved" && data.status !== "pending"}>{labels[data.status]}</Badge>}
        <form action={signOut}><Button type="submit" variant="secondaire">Se déconnecter</Button></form>
      </Card>
    </main>
  );
}
