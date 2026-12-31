import { AuthForm } from "@/features/auth/AuthForm";

export default async function Page({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  return <AuthForm mode="inscription" initialType={type === "merchant" ? "merchant" : "client"} />;
}
