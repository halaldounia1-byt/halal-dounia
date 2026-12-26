import { Badge, Button, Card } from "@/components/ui";
import { fcfa } from "@/features/catalogue/data";
import { setOrderStatus } from "@/features/merchant/actions";
import { getMerchant } from "@/features/merchant/data";

const labels: Record<string, string> = { created: "Créée", whatsapp_opened: "WhatsApp ouvert", pending: "En attente", accepted: "Acceptée", refused: "Refusée", completed: "Terminée", cancelled: "Annulée" };

export default async function Page() {
  const { supabase, store } = await getMerchant();
  const { data } = store ? await supabase.from("orders").select("*, order_items(product_name, quantity)").eq("store_id", store.id).order("created_at", { ascending: false }).limit(50) : { data: [] };
  return (
    <>
      <h1 className="text-2xl text-profond">Mes commandes</h1>
      {!data?.length && <Card>Aucune commande pour le moment.</Card>}
      {data?.map((o) => (
        <Card key={o.id} className="space-y-2">
          <p className="font-bold">{o.number}, {new Date(o.created_at).toLocaleDateString("fr-FR")} <Badge>{labels[o.status]}</Badge></p>
          <p>{o.customer_name}, {o.customer_phone}, {o.commune} {o.address}</p>
          <ul>{o.order_items.map((i: { product_name: string; quantity: number }) => <li key={i.product_name}>{i.product_name} x {i.quantity}</li>)}</ul>
          {o.instructions && <p>Instructions : {o.instructions}</p>}
          <p className="font-semibold">Total indicatif : {fcfa(o.total_fcfa)}</p>
          <a href={`https://wa.me/${o.customer_phone.replace("+", "")}`} target="_blank" rel="noopener noreferrer" className="underline">Contacter sur WhatsApp</a>
          <form action={setOrderStatus} className="flex gap-2">
            <input type="hidden" name="id" value={o.id} />
            <select name="status" aria-label="Nouveau statut" defaultValue="accepted" className="min-h-11 rounded-lg border border-gris/40 px-2">
              {["pending", "accepted", "refused", "completed", "cancelled"].map((s) => <option key={s} value={s}>{labels[s]}</option>)}
            </select>
            <Button type="submit" variant="secondaire">Mettre à jour</Button>
          </form>
        </Card>
      ))}
    </>
  );
}
