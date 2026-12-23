import Image from "next/image";

const variants = {
  horizontal: { src: "/brand/logo-horizontal.svg", w: 950, h: 300 },
  vertical: { src: "/brand/logo-vertical.svg", w: 920, h: 770 },
  vert: { src: "/brand/logo-fond-vert.svg", w: 920, h: 770 },
  symbole: { src: "/brand/symbole.svg", w: 630, h: 460 },
} as const;

export function Logo({ variant = "horizontal", className }: { variant?: keyof typeof variants; className?: string }) {
  const v = variants[variant];
  return <Image src={v.src} width={v.w} height={v.h} alt="Halal Dounia" className={className} unoptimized />;
}
