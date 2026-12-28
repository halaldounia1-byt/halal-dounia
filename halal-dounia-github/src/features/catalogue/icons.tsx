import { Apple, BookOpen, Drumstick, Fish, Beef, Footprints, Package, Shirt, ShoppingBasket, Sofa, Sparkles } from "lucide-react";

const icons = {
  "viandes-volailles": Drumstick, boucherie: Beef, poissons: Fish, alimentation: ShoppingBasket, "fruits-legumes": Apple, mode: Shirt,
  "articles-islamiques": BookOpen, parfumerie: Sparkles, chaussures: Footprints, maison: Sofa,
};

export function CategoryIcon({ slug, size = 20 }: { slug: string; size?: number }) {
  const Icon = icons[slug as keyof typeof icons] ?? Package;
  return <Icon size={size} aria-hidden="true" />;
}
