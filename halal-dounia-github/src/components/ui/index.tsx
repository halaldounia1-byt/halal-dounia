import type { ComponentProps } from "react";

const styles = {
  primaire: "bg-vert text-white hover:bg-profond",
  secondaire: "border border-profond text-profond hover:bg-menthe",
  danger: "bg-alerte text-white",
};

export function Button({ variant = "primaire", className = "", ...props }: ComponentProps<"button"> & { variant?: keyof typeof styles }) {
  return <button type="button" className={`min-h-11 rounded-lg px-5 font-semibold disabled:opacity-50 ${styles[variant]} ${className}`} {...props} />;
}

export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`rounded-xl border border-brume bg-white p-5 ${className}`} {...props} />;
}

export function Badge({ children, alerte = false }: { children: React.ReactNode; alerte?: boolean }) {
  return <span className={`rounded-full px-3 py-1 text-sm font-semibold ${alerte ? "bg-alerte/10 text-alerte" : "bg-menthe text-profond"}`}>{children}</span>;
}

export function Field({ label, error, id, ...props }: ComponentProps<"input"> & { label: string; error?: string; id: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">{label}</label>
      <input id={id} aria-invalid={!!error} className="min-h-11 w-full rounded-lg border border-gris/40 bg-white px-3" {...props} />
      {error && <p role="alert" className="mt-1 text-sm text-alerte">{error}</p>}
    </div>
  );
}
