import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Role = "client" | "merchant" | "admin" | "super_admin";

/** Vérifie côté serveur la session et le rôle (la RLS protège aussi les données). */
export async function requireRole(...allowed: Role[]) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  const { data } = await supabase.from("user_roles").select("role").eq("user_id", user.id).single();
  const role = data?.role as Role | undefined;
  if (!role || !allowed.includes(role)) redirect("/compte");
  return { supabase, user, role };
}
