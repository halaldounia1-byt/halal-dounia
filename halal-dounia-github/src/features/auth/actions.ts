"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type State = { error?: string; message?: string };

const email = z.email("Adresse e-mail invalide");
const password = z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères");
const signupSchema = z
  .object({
    account_type: z.enum(["client", "merchant"]),
    full_name: z.string().trim().min(2, "Indiquez votre nom").max(120),
    phone: z.string().transform((v) => v.replace(/\s/g, "")).pipe(z.string().regex(/^(\+225)?\d{10}$/, "Numéro ivoirien à 10 chiffres attendu")),
    business_name: z.string().trim().max(120).default(""),
    commune: z.string().trim().max(80).default(""),
    email,
    password,
  })
  .refine((d) => d.account_type === "client" || (d.business_name.length >= 2 && d.commune.length >= 2), "Indiquez le nom de la boutique et la commune");

async function origin() {
  return (await headers()).get("origin") ?? "http://localhost:3000";
}

export async function signUp(_: State, form: FormData): Promise<State> {
  const parsed = signupSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { email, password, ...data } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({ email, password, options: { data, emailRedirectTo: `${await origin()}/auth/confirm` } });
  if (error) return { error: "Inscription impossible. Vérifiez les informations ou réessayez plus tard." };
  return { message: "Consultez votre e-mail pour confirmer votre compte." };
}

export async function signIn(_: State, form: FormData): Promise<State> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: String(form.get("email")), password: String(form.get("password")) });
  if (error) return { error: "E-mail ou mot de passe incorrect, ou compte non confirmé." };
  redirect("/compte");
}

export async function signOut() {
  await (await createClient()).auth.signOut();
  redirect("/connexion");
}

export async function requestReset(_: State, form: FormData): Promise<State> {
  const parsed = email.safeParse(form.get("email"));
  if (!parsed.success) return { error: "Adresse e-mail invalide" };
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, { redirectTo: `${await origin()}/auth/confirm?next=/nouveau-mot-de-passe` });
  if (error) return { error: "Envoi impossible pour le moment. Réessayez plus tard." };
  return { message: "Si un compte existe, un e-mail vient d’être envoyé." };
}

export async function updatePassword(_: State, form: FormData): Promise<State> {
  const parsed = password.safeParse(form.get("password"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { error } = await (await createClient()).auth.updateUser({ password: parsed.data });
  if (error) return { error: "Modification impossible. Redemandez un lien." };
  redirect("/compte");
}
