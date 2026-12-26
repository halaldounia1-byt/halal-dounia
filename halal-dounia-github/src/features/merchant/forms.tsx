"use client";
import { useActionState, useState, type ComponentProps } from "react";
import { Button, Field } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import { saveProduct, saveStore, type State } from "./actions";

const input = "min-h-11 w-full rounded-lg border border-gris/40 bg-white px-3";

// Champs contrôlés : la saisie reste en place après une erreur.
function useValues(initial: Record<string, string>) {
  const [v, set] = useState(initial);
  return (name: string) => ({ id: name, name, value: v[name] ?? "", onChange: (e: { target: { value: string } }) => set({ ...v, [name]: e.target.value }) });
}
function Submit({ state, pending, onSubmit }: { state: State; pending: boolean; onSubmit?: ComponentProps<"button">["onClick"] }) {
  return (
    <>
      {state.error && <p role="alert" className="text-alerte">{state.error}</p>}
      {state.message && <p role="status" className="text-profond">{state.message}</p>}
      <Button type="submit" disabled={pending} onClick={onSubmit}>{pending ? "Enregistrement…" : "Enregistrer"}</Button>
    </>
  );
}

export function StoreForm({ initial }: { initial: Record<string, string> }) {
  const [state, action, pending] = useActionState<State, FormData>(saveStore, {});
  const bind = useValues(initial);
  return (
    <form action={action} className="space-y-3">
      <Field label="Nom de la boutique" required {...bind("name")} />
      <Field label="Description" {...bind("description")} />
      <Field label="Commune" required {...bind("commune")} />
      <Field label="Numéro WhatsApp des commandes" required type="tel" {...bind("whatsapp")} />
      <Submit state={state} pending={pending} />
    </form>
  );
}

export function ProductForm({ storeId, categories, initial, available = true }: { storeId: string; categories: { id: string; name: string }[]; initial: Record<string, string>; available?: boolean }) {
  const [state, action, pending] = useActionState<State, FormData>(saveProduct, {});
  const bind = useValues({ status: "published", ...initial });
  const [photos, setPhotos] = useState<string[]>([]);
  const [upload, setUpload] = useState({ busy: false, error: "" });
  async function add(files: FileList | null) {
    if (!files) return;
    setUpload({ busy: true, error: "" });
    const bucket = createClient().storage.from("catalogue");
    const urls: string[] = [];
    for (const file of Array.from(files).slice(0, 5)) {
      const path = `${storeId}/${crypto.randomUUID()}.${file.type.split("/")[1]}`;
      const { error } = await bucket.upload(path, file);
      if (error) { setUpload({ busy: false, error: "Photo refusée : JPG, PNG ou WebP, 3 Mo maximum." }); return; }
      urls.push(bucket.getPublicUrl(path).data.publicUrl);
    }
    setPhotos(urls);
    setUpload({ busy: false, error: "" });
  }
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="id" value={initial.id ?? ""} />
      {photos.map((u) => <input key={u} type="hidden" name="photo" value={u} />)}
      <Field label="Nom du produit" required {...bind("name")} />
      <select aria-label="Catégorie" required className={input} {...bind("category_id")}>
        <option value="">Choisir une catégorie</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <Field label="Prix (FCFA)" required type="number" min="1" {...bind("price_fcfa")} />
      <Field label="Description" {...bind("description")} />
      <Field label="Conditions particulières (facultatif)" {...bind("conditions")} />
      <label className="block text-sm font-semibold">Photos (5 maximum ; remplacent les anciennes)
        <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => add(e.target.files)} className="mt-1 block w-full" />
      </label>
      <p role="status" className="text-sm">{upload.busy ? "Envoi des photos…" : upload.error || (photos.length ? `${photos.length} photo(s) prête(s)` : "")}</p>
      <label className="flex gap-2"><input type="checkbox" name="available" defaultChecked={available} /> Disponible</label>
      <select aria-label="Publication" className={input} {...bind("status")}>
        <option value="published">Publier</option><option value="draft">Brouillon</option><option value="archived">Archiver</option>
      </select>
      <Submit state={state} pending={pending || upload.busy} />
    </form>
  );
}
