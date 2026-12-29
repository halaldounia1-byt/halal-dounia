"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";

const slides = [
  { img: "marque", w: 868, h: 572, alt: "Une cliente avec son téléphone et ses achats", title: "Le commerce halal, à portée de main.", text: "Des commerçants d’Abidjan, réunis sur une seule plateforme.", cta: "Découvrir", href: "/catalogue" },
  { img: "choix", w: 345, h: 424, alt: "Viandes, poissons, légumes, tenues, livres et chaussures", title: "Tout pour votre quotidien.", text: "Alimentation, mode, articles islamiques, maison et plus encore.", cta: "Voir les produits", href: "/catalogue" },
  { img: "commande", w: 201, h: 424, alt: "Un client qui commande sur son téléphone", title: "Commandez sur WhatsApp.", text: "Paiement et livraison se règlent directement avec le commerçant.", cta: "Commencer mes achats", href: "/catalogue" },
  { img: "vendeur", w: 188, h: 275, alt: "Un commerçant souriant en tablier", title: "Vendez sur Halal Dounia.", text: "Votre boutique en ligne pour 2 000 FCFA par mois, sans commission.", cta: "Devenir commerçant", href: "/inscription" },
];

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
    <section aria-roledescription="carrousel" aria-label="Présentation de Halal Dounia" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}
      className="relative flex flex-col overflow-hidden rounded-xl border-b-8 border-or bg-profond text-white">
      <div className="grid flex-1">
        {slides.map((s, i) => {
          const active = i === index;
          const Title = i === 0 ? "h1" : "h2";
          return (
            <div key={s.img} inert={!active} className={`col-start-1 row-start-1 flex flex-col transition-all duration-1000 ease-out ${active ? "opacity-100" : "translate-x-8 opacity-0"}`}>
              <div className="relative aspect-[868/572] w-full overflow-hidden bg-ivoire">
                {/* Fond flouté : remplit les côtés sans couper la photo. */}
                <Image src={`/pub/${s.img}.webp`} alt="" aria-hidden="true" width={s.w} height={s.h} unoptimized className="absolute inset-0 h-full w-full scale-110 object-cover blur-xl" />
                <Image src={`/pub/${s.img}.webp`} alt={s.alt} width={s.w} height={s.h} unoptimized priority={i === 0}
                  className={`absolute inset-0 h-full w-full object-contain ${active ? "motion-safe:animate-[zoom_7s_ease-out_both]" : ""}`} />
                {["left-3 top-4", "right-4 top-1/3", "left-6 bottom-5"].map((pos, n) => (
                  <span key={pos} aria-hidden="true" style={{ animationDelay: `-${n}s` }} className={`absolute ${pos} size-3 rounded-br-full rounded-tl-full bg-or motion-safe:animate-[flotte_4s_ease-in-out_infinite]`} />
                ))}
              </div>
              <div className="flex flex-col items-start gap-3 p-5 pb-3">
                {[
                  <Title key="t" className="text-3xl">{s.title}</Title>,
                  <p key="p">{s.text}</p>,
                  <Link key="c" href={s.href} className="inline-block rounded-full bg-or px-5 py-3 font-semibold text-anthracite motion-safe:animate-[pulsation_2.5s_ease-in-out_infinite]">{s.cta}</Link>,
                ].map((el, n) => (
                  <div key={n} style={{ transitionDelay: active ? `${300 + n * 250}ms` : "0ms" }} className={`transition-all duration-700 ${active ? "opacity-100" : "translate-y-4 opacity-0"}`}>{el}</div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-center gap-1 pb-1">
        {slides.map((s, i) => (
          <button key={s.img} type="button" aria-label={`Diapositive ${i + 1}`} aria-current={i === index} onClick={() => setIndex(i)} className="grid size-9 place-items-center">
            <span className={`h-2 rounded-full transition-all ${i === index ? "w-7 bg-or" : "w-2 bg-white/50"}`} />
          </button>
        ))}
        <button type="button" aria-label={paused ? "Reprendre le diaporama" : "Mettre en pause"} onClick={() => setPaused(!paused)} className="grid size-9 place-items-center">{paused ? <Play size={16} /> : <Pause size={16} />}</button>
      </div>
    </section>
  );
}
