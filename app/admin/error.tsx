"use client";

import Link from "next/link";
import { useEffect } from "react";

import { Icon } from "@/components/ui/icons";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[admin]", error);
  }, [error]);

  return (
    <div className="flex min-h-[65vh] items-center justify-center py-8">
      <div className="w-full max-w-lg rounded-[24px] border border-line bg-white p-7 text-center shadow-[0_25px_70px_-45px_rgba(11,47,74,.45)] sm:p-9">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-coral-soft text-coral">
          <Icon name="alert" size={25} />
        </span>
        <p className="eyebrow mt-5 justify-center">Panel administrativo</p>
        <h1 className="mt-2.5 font-display text-[1.8rem] font-semibold leading-tight tracking-[-0.04em] text-navy">
          No pudimos cargar esta sección.
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-[13px] leading-5 text-muted">
          Ocurrió un problema al consultar los datos del panel. Puedes
          reintentar o volver al resumen general.
        </p>

        {error.digest ? (
          <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-mist px-2.5 py-1 text-[10.5px] font-bold text-muted">
            <Icon name="info" size={9} />
            Código: {error.digest}
          </p>
        ) : null}

        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-brand px-4 text-[12.5px] font-extrabold text-white transition hover:bg-brand-dark"
          >
            <Icon name="trending-up" size={13} />
            Reintentar
          </button>
          <Link
            href="/admin"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line px-4 text-[12.5px] font-bold text-navy transition hover:border-brand/30 hover:text-brand"
          >
            <Icon name="grid" size={13} />
            Ir al panel
          </Link>
        </div>

        <p className="mt-5 border-t border-line/70 pt-4 text-[11px] text-muted">
          Si el problema continúa, revisa la conexión con Supabase o contacta
          al equipo técnico.
        </p>
      </div>
    </div>
  );
}
