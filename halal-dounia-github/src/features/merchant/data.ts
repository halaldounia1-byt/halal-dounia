import { requireRole } from "@/features/auth/session";

export async function getMerchant() {
  const { supabase, user } = await requireRole("merchant");
  const { data: merchant } = await supabase.from("merchant_profiles").select("id, business_name, commune, status").eq("user_id", user.id).single();
  const { data: store } = await supabase.from("stores").select("*").eq("merchant_id", merchant!.id).maybeSingle();
  return { supabase, merchant: merchant!, store };
}
