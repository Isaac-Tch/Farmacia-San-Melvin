"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

import { Icon } from "@/components/ui/icons";

type CheckEmailPanelProps = {
  email: string;
};

type ResendResponse = {
  message?: string;
  devLink?: string;
};

const RESET_LINK_KEY = "sm_reset_dev_link";

function subscribeToResetLink(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getResetLinkSnapshot() {
  if (typeof window === "undefined") return "";
  return window.sessionStorage.getItem(RESET_LINK_KEY) ?? "";
}

export function CheckEmailPanel({ email }: CheckEmailPanelProps) {
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [devLinkOverride, setDevLinkOverride] = useState("");
  const storedDevLink = useSyncExternalStore(
    subscribeToResetLink,
    getResetLinkSnapshot,
    () => "",
  );
  const devLink = devLinkOverride || storedDevLink;

  const resend = async () => {
    if (!email) {
      setError("Vuelve a solicitar el enlace desde la pantalla anterior.");
      return;
    }

    setSending(true);
    setError("");
    setStatus("");

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as ResendResponse;

      if (!response.ok) {
        throw new Error(data.message ?? "No pudimos reenviar el enlace.");
      }

      if (data.devLink) {
        window.sessionStorage.setItem(RESET_LINK_KEY, data.devLink);
        setDevLinkOverride(data.devLink);
      }

      setStatus(
        "Si el correo está registrado, enviamos un nuevo enlace. Revisa también tu carpeta de spam.",
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "No pudimos reenviar el enlace. Intenta nuevamente.",
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="text-center">
      <span className="relative mx-auto grid h-[86px] w-[86px] place-items-center rounded-full border border-[#2ee6c8]/35 bg-[#0a5a51] text-white shadow-[0_0_46px_rgba(46,230,200,0.2)]">
        <Icon name="mail" size={36} strokeWidth={1.8} />
        <span className="absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full border-[3px] border-[#032f2c] bg-[#10e3c5] text-[#043531]">
          <Icon name="check" size={14} strokeWidth={3} />
        </span>
      </span>

      <h1 className="mt-7 font-sans text-[clamp(2rem,4.2vw,2.9rem)] font-extrabold leading-[1.05] tracking-[-0.035em] text-white">
        ¡Revisa tu correo!
      </h1>
      <p className="mx-auto mt-4 max-w-[440px] text-[16.5px] leading-6 text-white/60">
        Hemos enviado un enlace de recuperación a tu correo electrónico.
        <br />
        Ábrelo para crear una nueva contraseña.
      </p>

      {email ? (
        <span className="mt-4 inline-flex max-w-full items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-2 text-[14.5px] font-semibold text-white/85">
          <Icon name="mail" size={13} className="shrink-0 text-[#2ee6c8]" />
          <span className="truncate">{email}</span>
        </span>
      ) : null}

      <div className="my-7 border-t border-white/15" />

      <Link href="/login" className="auth-btn">
        Volver al inicio de sesión
        <Icon name="arrow-right" size={19} strokeWidth={2.2} />
      </Link>

      <p className="mt-6 text-[14.5px] leading-5 text-white/75">
        ¿No recibiste el correo? Revisa tu carpeta de spam.
        <br />
        <button
          type="button"
          onClick={resend}
          disabled={sending}
          className="mt-0.5 font-semibold text-[#2ee6c8] underline decoration-[#2ee6c8]/70 underline-offset-[3px] transition hover:text-white disabled:opacity-60"
        >
          {sending ? "Reenviando…" : "Reenviar enlace"}
        </button>
      </p>

      {status ? (
        <p
          className="mt-4 rounded-xl border border-[#2ee6c8]/20 bg-[#2ee6c8]/10 px-3.5 py-2.5 text-[13.5px] leading-4 text-[#aaf8ec]"
          role="status"
        >
          {status}
        </p>
      ) : null}

      {error ? (
        <p
          className="mt-4 rounded-xl border border-coral/20 bg-coral/10 px-3.5 py-2.5 text-[13.5px] leading-4 text-[#ffc3ce]"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      {process.env.NODE_ENV !== "production" && devLink ? (
        <div className="mt-5 rounded-xl border border-dashed border-white/20 bg-black/15 p-3 text-left">
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-white/40">
            Modo local · sin proveedor de correo
          </p>
          <Link
            href={devLink}
            className="mt-1.5 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#2ee6c8] underline underline-offset-2"
          >
            Abrir enlace de recuperación de prueba
            <Icon name="arrow-up-right" size={11} />
          </Link>
        </div>
      ) : null}
    </div>
  );
}
