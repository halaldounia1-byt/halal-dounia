"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { Button, Card, Field } from "@/components/ui";
import { Logo } from "@/components/Logo";
import { requestReset, signIn, signUp, updatePassword, type State } from "./actions";

const modes = {
  connexion: { title: "Se connecter", action: signIn },
  inscription: { title: "Créer mon compte", action: signUp },
  oubli: { title: "Recevoir un lien", action: requestReset },
  nouveau: { title: "Enregistrer le mot de passe", action: updatePassword },
};

export function AuthForm({ mode }: { mode: keyof typeof modes }) {
  const { title, action } = modes[mode];
  const [state, submit, pending] = useActionState<State, FormData>(action, {});
  const [type, setType] = useState("client");
  // Les champs sont contrôlés pour ne pas être vidés après une erreur.
  const [values, setValues] = useState<Record<string, string>>({});
  const field = (name: string, label: string, inputType = "text") => (
    <Field id={name} name={name} label={label} type={inputType} required value={values[name] ?? ""} onChange={(e) => setValues({ ...values, [name]: e.target.value })} />
  );
  return (
    <main className="mx-auto max-w-md p-4">
      <Link href="/"><Logo className="mx-auto my-6 h-auto w-56" /></Link>
      <Card>
        <h1 className="mb-4 text-2xl text-profond">{title}</h1>
        <form action={submit} className="space-y-4">
          {mode === "inscription" && (
            <>
              <label className="block text-sm font-semibold">Je suis
                <select name="account_type" value={type} onChange={(e) => setType(e.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-gris/40 bg-white px-3">
                  <option value="client">Client</option>
                  <option value="merchant">Commerçant</option>
                </select>
              </label>
              {field("full_name", "Nom complet")}
              {field("phone", "Numéro WhatsApp", "tel")}
              {type === "merchant" && <>{field("business_name", "Nom de la boutique")}{field("commune", "Commune")}</>}
            </>
          )}
          {mode !== "nouveau" && field("email", "E-mail", "email")}
          {mode !== "oubli" && field("password", mode === "nouveau" ? "Nouveau mot de passe" : "Mot de passe", "password")}
          {state.error && <p role="alert" className="text-alerte">{state.error}</p>}
          {state.message && <p role="status" className="text-profond">{state.message}</p>}
          <Button type="submit" disabled={pending} className="w-full">{pending ? "Patientez…" : title}</Button>
        </form>
        <p className="mt-4 flex flex-wrap gap-4 text-sm text-profond underline">
          {mode !== "connexion" && <Link href="/connexion">J’ai déjà un compte</Link>}
          {mode === "connexion" && <><Link href="/inscription">Créer un compte</Link><Link href="/mot-de-passe-oublie">Mot de passe oublié</Link></>}
        </p>
      </Card>
    </main>
  );
}
