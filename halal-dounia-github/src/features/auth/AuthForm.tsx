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

export function AuthForm({ mode, initialType = "client" }: { mode: keyof typeof modes; initialType?: "client" | "merchant" }) {
  const { title, action } = modes[mode];
  const [state, submit, pending] = useActionState<State, FormData>(action, {});
  const [type, setType] = useState<string>(initialType);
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
              <fieldset>
                <legend className="mb-1 text-sm font-semibold">Je veux</legend>
                <div className="grid grid-cols-2 gap-2">
                  {[["client", "Acheter (client)"], ["merchant", "Vendre (commerçant)"]].map(([value, label]) => (
                    <label key={value} className={`flex min-h-11 items-center gap-2 rounded-lg border-2 px-3 text-sm font-semibold ${type === value ? "border-vert bg-menthe" : "border-brume"}`}>
                      <input type="radio" name="account_type" value={value} checked={type === value} onChange={() => setType(value)} />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>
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
