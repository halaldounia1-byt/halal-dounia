"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import { Button, Card } from "@/components/ui";
import { Confirmation, OrderForm } from "@/features/orders/OrderForm";
import type { Receipt } from "@/features/orders/actions";

export type Item = { id: string; name: string; price: number; store: string; storeName: string; qty: number };
const KEY = "hd-panier";
const read = () => { try { return localStorage.getItem(KEY) ?? "[]"; } catch { return "[]"; } };
function subscribe(cb: () => void) {
  window.addEventListener("storage", cb); window.addEventListener(KEY, cb);
  return () => { window.removeEventListener("storage", cb); window.removeEventListener(KEY, cb); };
}
function save(items: Item[]) {
  try { localStorage.setItem(KEY, JSON.stringify(items)); window.dispatchEvent(new Event(KEY)); } catch {}
}
function useCart(): Item[] {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  return useMemo(() => { try { return JSON.parse(raw) as Item[]; } catch { return []; } }, [raw]);
}

export function CartLink() {
  const n = useCart().reduce((s, i) => s + i.qty, 0);
  return <Link href="/panier" className="font-semibold">Panier ({n})</Link>;
}

export function AddToCart({ item }: { item: Omit<Item, "qty"> }) {
  const items = useCart();
  const qty = items.find((i) => i.id === item.id)?.qty ?? 0;
  const router = useRouter();
  const order = () => { if (!qty) save([...items, { ...item, qty: 1 }]); router.push("/panier"); };
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button onClick={() => save(qty ? items.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i)) : [...items, { ...item, qty: 1 }])}>Ajouter au panier</Button>
      <Button variant="secondaire" onClick={order}>Commander</Button>
      {qty > 0 && <Link href="/panier" role="status" className="text-profond underline">{qty} dans le panier</Link>}
    </div>
  );
}

export function CartView() {
  const items = useCart();
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const done = receipts.map((r) => <Confirmation key={r.id} receipt={r} />);
  if (!items.length && receipts.length) return <div className="space-y-4">{done}</div>;
  if (!items.length) return <Card>Votre panier est vide. <Link href="/catalogue" className="underline">Voir les produits</Link></Card>;
  const change = (id: string, d: number) => save(items.map((i) => (i.id === id ? { ...i, qty: Math.min(99, Math.max(1, i.qty + d)) } : i)));
  const fcfa = (n: number) => `${n.toLocaleString("fr-FR")} FCFA`;
  return (
    <div className="space-y-4">
      {done}
      {[...new Set(items.map((i) => i.store))].map((store) => {
        const group = items.filter((i) => i.store === store);
        return (
          <Card key={store} className="space-y-3">
            <h2 className="text-lg">{group[0].storeName}</h2>
            {group.map((i) => (
              <div key={i.id} className="flex flex-wrap items-center justify-between gap-2">
                <span>{i.name}<br /><span className="text-sm text-gris">{fcfa(i.price)}</span></span>
                <span className="flex items-center gap-2">
                  <Button variant="secondaire" aria-label={`Retirer une unité de ${i.name}`} onClick={() => change(i.id, -1)}>−</Button>
                  {i.qty}
                  <Button variant="secondaire" aria-label={`Ajouter une unité de ${i.name}`} onClick={() => change(i.id, 1)}>+</Button>
                  <button type="button" className="text-alerte underline" onClick={() => save(items.filter((x) => x.id !== i.id))}>Supprimer</button>
                </span>
              </div>
            ))}
            <p className="font-bold">Total indicatif : {fcfa(group.reduce((s, i) => s + i.price * i.qty, 0))}</p>
            <p className="text-sm text-gris">Une commande par boutique. Paiement et livraison à convenir avec le commerçant.</p>
            <OrderForm items={group} onDone={(r) => { setReceipts((all) => [...all, r]); save(items.filter((x) => x.store !== store)); window.scrollTo(0, 0); }} />
          </Card>
        );
      })}
      <Link href="/catalogue" className="text-profond underline">Continuer mes achats</Link>
    </div>
  );
}
