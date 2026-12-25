"use client";
import { useState, useTransition } from "react";
import { Button, Card, Field } from "@/components/ui";
import type { Item } from "@/features/catalogue/cart";
import { createOrder, markWhatsAppOpened, type Receipt } from "./actions";

const empty = { name: "", phone: "", commune: "", address: "", instructions: "", website: "" };

export function OrderForm({ items, onDone }: { items: Item[]; onDone: (r: Receipt) => void }) {
  const [v, setV] = useState(empty);
  const [review, setReview] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const id = items[0].store;
  const field = (key: keyof typeof empty, label: string, required = true) => (
    <Field id={`${key}-${id}`} label={label} required={required} value={v[key]} onChange={(e) => setV({ ...v, [key]: e.target.value })} />
  );
  const confirm = () => start(async () => {
    setError("");
    try {
      const r = await createOrder({ ...v, store: id, items: items.map(({ id, qty }) => ({ id, qty })) });
      if ("error" in r) setError(r.error); else onDone(r.receipt);
    } catch { setError("Connexion interrompue. Vérifiez votre réseau avant de réessayer."); }
  });
  return (
    <form className="space-y-3 border-t border-brume pt-3" onSubmit={(e) => { e.preventDefault(); setReview(true); }}>
      {review ? (
        <>
          <h3 className="text-lg">Vérifiez avant de valider</h3>
          <p>{v.name}, {v.phone}<br />{v.commune} {v.address}<br />{v.instructions}</p>
          <ul>{items.map((i) => <li key={i.id}>{i.name} x {i.qty}</li>)}</ul>
          {error && <p role="alert" className="text-alerte">{error}</p>}
          <div className="flex flex-wrap gap-3">
            <Button onClick={confirm} disabled={pending}>{pending ? "Enregistrement…" : "Valider la commande"}</Button>
            <Button variant="secondaire" disabled={pending} onClick={() => setReview(false)}>Modifier</Button>
          </div>
        </>
      ) : (
        <>
          {field("name", "Nom complet")}
          {field("phone", "Numéro WhatsApp")}
          {field("commune", "Commune")}
          {field("address", "Quartier ou adresse (facultatif)", false)}
          {field("instructions", "Instructions (facultatif)", false)}
          <input tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={v.website} onChange={(e) => setV({ ...v, website: e.target.value })} />
          <p className="text-sm text-gris">Ces informations sont enregistrées et transmises au commerçant pour traiter votre commande.</p>
          <Button type="submit">Vérifier ma commande</Button>
        </>
      )}
    </form>
  );
}

export function Confirmation({ receipt }: { receipt: Receipt }) {
  return (
    <Card className="space-y-3 border-vert">
      <h2 className="text-xl text-profond">Commande {receipt.number} enregistrée</h2>
      <p>Total indicatif : {receipt.total.toLocaleString("fr-FR")} FCFA. Aucun paiement n’a été effectué.</p>
      <a href={receipt.url} target="_blank" rel="noopener noreferrer" onClick={() => void markWhatsAppOpened(receipt.id)} className="inline-block rounded-lg bg-vert px-5 py-3 font-semibold text-white">Ouvrir WhatsApp</a>
      <p className="text-sm">Dans WhatsApp, appuyez sur « Envoyer » pour prévenir le commerçant.</p>
      <details><summary className="text-sm underline">WhatsApp ne s’ouvre pas ? Copier le message</summary><pre className="whitespace-pre-wrap text-sm">{receipt.message}</pre></details>
    </Card>
  );
}
