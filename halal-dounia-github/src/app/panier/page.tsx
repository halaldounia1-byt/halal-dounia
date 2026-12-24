import { Shell } from "@/components/Shell";
import { CartView } from "@/features/catalogue/cart";

export const metadata = { title: "Panier" };

export default function Page() {
  return (
    <Shell>
      <h1 className="text-3xl text-profond">Mon panier</h1>
      <CartView />
    </Shell>
  );
}
