"use client";

import Link from "next/link";
import { useEffect } from "react";

import { Logo } from "@/components/brand/logo";
import { Icon } from "@/components/ui/icons";

export default function StorefrontError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[tienda]", error);
  }, [error]);

  return (
    <section className="relative overflow-hidden bg-cream/60">
      <div className="dotted-grid absolute inset-0 opacity-30" />
      <div className="absolute -left-20 top-10 h-64 w-64 rounded-full border-[42px] border-brand-soft/80" />
      <div className="absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-mint/50 blur-2xl" />

      <div className="shell relative flex min-h-[70vh] flex-col items-center justify-center py-14 text-center">
        <Logo />
        <span className="mt-8 grid h-16 w-16 place-items-center rounded-2xl bg-white text-coral shadow-[0_18px_40px_-28px_rgba(11,47,74,.35)]">
          <Icon name="alert" size={28} />
        </span>
        <p className="eyebrow mt-5 justify-center">Algo no salió como esperábamos</p>
        <h1 className="mt-3 max-w-xl font-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.03] tracking-[-0.05em] text-navy">
          Estamos cuidando este detalle.
        </h1>
        <p className="mt-3 max-w-md text-[14px] leading-5 text-muted">
          No pudimos mostrar esta página en este momento. Vuelve a intentarlo;
          si el problema persiste, escríbenos y te ayudamos con gusto.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={reset} className="btn btn-primary">
            Volver a intentar
            <Icon name="trending-up" size={14} />
          </button>
          <Link href="/" className="btn btn-secondary">
            <Icon name="home" size={14} />
            Ir al inicio
          </Link>
          <Link href="/contacto" className="btn btn-secondary">
            <Icon name="whatsapp" size={14} />
            Contactar soporte
          </Link>
        </div>

        {error.digest ? (
          <p className="mt-5 text-[11px] font-semibold text-muted/70">
            Referencia del error: {error.digest}
          </p>
        ) : null}
      </div>
    </section>
  );
}
