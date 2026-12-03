import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { Icon } from "@/components/ui/icons";

const suggestions = [
  {
    href: "/productos",
    label: "Explorar el catálogo",
    description: "Medicamentos, vitaminas y cuidado personal.",
    icon: "bag" as const,
  },
  {
    href: "/productos?categoria=ofertas",
    label: "Ver ofertas",
    description: "Precios especiales por tiempo limitado.",
    icon: "tag" as const,
  },
  {
    href: "/contacto",
    label: "Hablar con un farmacéutico",
    description: "Estamos para orientarte y acompañarte.",
    icon: "stethoscope" as const,
  },
];

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center overflow-hidden bg-cream/70">
      <div className="dotted-grid absolute inset-0 opacity-30" />
      <div className="absolute -left-24 top-16 h-72 w-72 rounded-full border-[46px] border-brand-soft/80" />
      <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-mint/50 blur-3xl" />

      <div className="shell relative grid w-full items-center gap-10 py-14 lg:grid-cols-[1fr_.85fr]">
        <div>
          <Logo />
          <p className="mt-8 text-[12px] font-extrabold uppercase tracking-[0.22em] text-coral">
            Error 404
          </p>
          <h1 className="mt-3 font-display text-[clamp(4rem,10vw,7.5rem)] font-semibold leading-none tracking-[-0.06em] text-navy">
            4<span className="italic text-brand">0</span>4
          </h1>
          <h2 className="mt-2 max-w-md font-display text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-tight tracking-[-0.04em] text-navy">
            Esta página se tomó un descanso.
          </h2>
          <p className="mt-3 max-w-md text-[14px] leading-5 text-muted">
            No encontramos lo que buscabas. Puede que el enlace haya cambiado o
            que el producto ya no esté disponible, pero tu bienestar sigue
            siendo nuestra prioridad.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/" className="btn btn-primary">
              <Icon name="home" size={14} />
              Volver al inicio
            </Link>
            <Link href="/productos" className="btn btn-secondary">
              Ver productos
              <Icon name="arrow-right" size={14} />
            </Link>
          </div>
        </div>

        <div className="rounded-[26px] border border-line bg-white p-5 shadow-[0_30px_80px_-50px_rgba(11,47,74,.5)] sm:p-6">
          <div className="flex items-center justify-between border-b border-line pb-3.5">
            <p className="text-[13px] font-extrabold text-navy">
              Quizá te interese
            </p>
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-soft text-brand">
              <Icon name="sparkles" size={13} />
            </span>
          </div>
          <div className="mt-1 divide-y divide-line/60">
            {suggestions.map((suggestion) => (
              <Link
                key={suggestion.href}
                href={suggestion.href}
                className="group flex items-center gap-3 py-3.5"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-mist text-brand transition group-hover:bg-brand group-hover:text-white">
                  <Icon name={suggestion.icon} size={16} />
                </span>
                <div className="min-w-0">
                  <p className="text-[12.5px] font-extrabold text-navy transition group-hover:text-brand">
                    {suggestion.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted">
                    {suggestion.description}
                  </p>
                </div>
                <Icon
                  name="chevron-right"
                  size={13}
                  className="ml-auto shrink-0 text-muted/50 transition group-hover:text-brand"
                />
              </Link>
            ))}
          </div>
          <p className="mt-2 rounded-xl bg-cream/80 px-3 py-2.5 text-center text-[11px] font-semibold text-muted">
            ¿Necesitas ayuda? Llámanos al{" "}
            <a href="tel:+50322501100" className="font-extrabold text-brand">
              +503 2250-1100
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}
