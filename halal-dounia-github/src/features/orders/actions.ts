"use server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  store: z.uuid(),
  items: z.array(z.object({ id: z.uuid(), qty: z.number().int().min(1).max(99) })).min(1).max(50),
  name: z.string().trim().min(2, "Indiquez votre nom complet").max(120),
  phone: z.string().transform((v) => v.replace(/[\s.-]/g, "")).pipe(z.string().regex(/^(\+225|00225)?\d{10}$/, "Numéro WhatsApp ivoirien à 10 chiffres attendu")),
  commune: z.string().trim().min(2, "Indiquez votre commune").max(80),
  address: z.string().trim().max(200),
  instructions: z.string().trim().max(500),
  website: z.string().max(0), // champ piège anti-robot
});

export type OrderInput = z.input<typeof schema>;
export type Receipt = { id: string; number: string; total: number; url: string; message: string };
type Created = { id: string; number: string; whatsapp: string; total: number; phone: string; lines: { name: string; qty: number }[] };

export async function createOrder(input: OrderInput): Promise<{ error: string } | { receipt: Receipt }> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  const { data, error } = await (await createClient()).rpc("create_order", {
    p_store: d.store, p_items: d.items, p_name: d.name, p_phone: d.phone, p_commune: d.commune, p_address: d.address, p_instructions: d.instructions,
  });
  if (error) {
    if (error.message.includes("LIMIT")) return { error: "Trop de commandes en peu de temps. Réessayez dans 10 minutes." };
    if (/ITEMS|STORE/.test(error.message)) return { error: "Un produit ou la boutique n’est plus disponible. Mettez votre panier à jour." };
    return { error: "La commande n’a pas été enregistrée. Réessayez." };
  }
  const o = data as Created;
  const message = [
    "Bonjour, vous avez reçu une nouvelle commande via Halal Dounia.",
    `Commande : ${o.number}`,
    `Client : ${d.name}`, `Téléphone : ${o.phone}`,
    `Commune : ${d.commune}${d.address ? `, ${d.address}` : ""}`,
    "Produits :", ...o.lines.map((l) => `- ${l.name} x ${l.qty}`),
    `Total indicatif : ${o.total.toLocaleString("fr-FR")} FCFA.`,
    ...(d.instructions ? [`Instructions : ${d.instructions}`] : []),
    "Merci de contacter directement le client pour confirmer la disponibilité, le paiement et la livraison.",
  ].join("\n");
  let number = o.whatsapp.replace(/\D/g, "").replace(/^00/, "");
  if (number.length === 10) number = `225${number}`;
  return { receipt: { id: o.id, number: o.number, total: o.total, message, url: `https://wa.me/${number}?text=${encodeURIComponent(message)}` } };
}

export async function markWhatsAppOpened(id: string) {
  if (z.uuid().safeParse(id).success) await (await createClient()).rpc("mark_whatsapp_opened", { p_order: id });
}
