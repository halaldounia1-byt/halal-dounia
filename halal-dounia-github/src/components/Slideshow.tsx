"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";

const slides = [1, 2, 3];
const alt = "Halal Dounia : le commerce halal, à portée de main. Commandez chez votre commerçant sur WhatsApp. Découvrir.";

export function Slideshow() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    if (paused || hover || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % slides.length), 6500);
    return () => clearTimeout(timer);
  }, [index, paused, hover]);

  return (
    // La largeur est limitée par la hauteur de l'écran pour que l'affiche reste visible en entier.
    <section aria-roledescription="carrousel" aria-label="Publicités Halal Dounia" className="mx-auto w-[min(100%,calc((100dvh-10.5rem)*1.5))] min-w-[min(100%,20rem)]">
      <h1 className="sr-only">Le commerce halal, à portée de main.</h1>
      <Link href="/catalogue" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} className="relative block aspect-[3/2] w-full">
        {slides.map((n, i) => (
          <Image key={n} src={`/pub/affiche-${n}.webp`} alt={i === index ? alt : ""} aria-hidden={i !== index} width={1536} height={1024} unoptimized priority={i === 0}
            className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-1000 ${i === index ? "opacity-100" : "opacity-0"}`} />
        ))}
      </Link>
      <div className="flex items-center justify-center gap-1">
        {slides.map((n, i) => (
          <button key={n} type="button" aria-label={`Affiche ${n}`} aria-current={i === index} onClick={() => setIndex(i)} className="grid size-9 place-items-center">
            <span className={`h-2 rounded-full transition-all ${i === index ? "w-7 bg-profond" : "w-2 bg-gris/40"}`} />
          </button>
        ))}
        <button type="button" aria-label={paused ? "Reprendre le diaporama" : "Mettre en pause"} onClick={() => setPaused(!paused)} className="grid size-9 place-items-center text-profond">{paused ? <Play size={16} /> : <Pause size={16} />}</button>
      </div>
    </section>
  );
}
