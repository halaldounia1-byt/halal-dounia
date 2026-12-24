import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/ui";
import { fcfa, type Product } from "./data";

export function Photo({ product }: { product: Product }) {
  const url = [...product.product_images].sort((a, b) => a.position - b.position)[0]?.url;
  return url
    ? <Image src={url} alt={product.name} width={600} height={600} unoptimized className="aspect-square w-full rounded-lg object-cover" />
    : <div className="grid aspect-square place-items-center rounded-lg bg-menthe text-sm text-gris">Sans photo</div>;
}

export function ProductGrid({ products, empty }: { products: Product[]; empty: string }) {
  if (!products.length) return <Card>{empty}</Card>;
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {products.map((p) => (
        <li key={p.id}>
          <Link href={`/produit/${p.slug}`} className="block h-full rounded-xl border border-brume bg-white p-3 hover:border-vert">
            <Photo product={p} />
            <p className="mt-2 font-semibold">{p.name}</p>
            <p className="font-bold text-profond">{fcfa(p.price_fcfa)}</p>
            <p className="text-sm text-gris">{p.stores.name}, {p.stores.commune}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
