import { Apple, Beef, Drumstick, Fish, Shirt } from "lucide-react";
import { Logo } from "@/components/Logo";

const bubbles = [
  { Icon: Drumstick, pos: "left-0 top-6", delay: "0s" },
  { Icon: Apple, pos: "right-2 top-0", delay: "-0.8s" },
  { Icon: Fish, pos: "right-0 bottom-10", delay: "-1.6s" },
  { Icon: Beef, pos: "left-4 bottom-2", delay: "-2.4s" },
  { Icon: Shirt, pos: "left-1/2 -bottom-3", delay: "-3.2s" },
];

export function HeroAnimation() {
  return (
    <div aria-hidden="true" className="relative mx-auto size-56 shrink-0 md:size-64">
      <div className="absolute inset-6 grid place-items-center rounded-full border-4 border-or bg-ivoire motion-safe:animate-[flotte_5s_ease-in-out_infinite]">
        <Logo variant="symbole" className="h-auto w-4/5" />
      </div>
      {bubbles.map(({ Icon, pos, delay }) => (
        <span key={delay} style={{ animationDelay: delay }} className={`absolute ${pos} grid size-12 place-items-center rounded-full bg-or text-profond shadow-lg motion-safe:animate-[flotte_4s_ease-in-out_infinite]`}>
          <Icon size={24} />
        </span>
      ))}
    </div>
  );
}
