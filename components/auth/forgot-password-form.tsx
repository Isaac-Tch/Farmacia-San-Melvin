"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { AuthField } from "@/components/auth/auth-field";
import { Icon } from "@/components/ui/icons";

type ForgotResponse = {
  message?: string;
  devLink?: string;
};

export function ForgotPasswordForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    const normalized = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalized }),
      });
      const data = (await response.json()) as ForgotResponse;

      if (!response.ok) {
        throw new Error(data.message ?? "No pudimos enviar el enlace.");
      }

      if (data.devLink) {
        window.sessionStorage.setItem("sm_reset_dev_link", data.devLink);
      } else {
        window.sessionStorage.removeItem("sm_reset_dev_link");
      }

      router.push(`/recuperar/enviado?email=${encodeURIComponent(normalized)}`);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "No pudimos enviar el enlace. Intenta nuevamente.",
      );
      setLoading(false);
    }
  };

  return (
    <div className="text-center">
      <span className="mx-auto grid h-[86px] w-[86px] place-items-center rounded-full border border-[#2ee6c8]/20 bg-[#0c5b52] text-white shadow-[0_0_46px_rgba(46,230,200,0.18)]">
        <Icon name="lock" size={36} strokeWidth={1.9} />
      </span>

      <h1 className="mt-7 font-sans text-[clamp(2rem,4.2vw,2.9rem)] font-extrabold leading-[1.05] tracking-[-0.035em] text-white">
        Recuperar contraseña
      </h1>
      <p className="mx-auto mt-4 max-w-[440px] text-[13.5px] leading-6 text-white/60">
        Ingresa tu correo electrónico y te enviaremos las instrucciones para
        restablecer tu clave.
      </p>

      <div className="my-7 border-t border-white/15" />

      <form onSubmit={submit} className="space-y-4 text-left">
        <AuthField
          icon="mail"
          label="Correo electrónico"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="Tu correo electrónico"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          autoFocus
        />

        {error ? (
          <div
            className="flex items-start gap-2.5 rounded-xl border border-coral/20 bg-coral/10 px-3.5 py-3 text-[11.5px] leading-5 text-[#ffc3ce]"
            role="alert"
          >
            <Icon name="alert" size={16} className="mt-0.5 shrink-0" />
            {error}
          </div>
        ) : null}

        <button type="submit" disabled={loading} className="auth-btn">
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#043531]/30 border-t-[#043531]" />
              Enviando…
            </>
          ) : (
            <>
              Enviar enlace
              <Icon name="arrow-right" size={19} strokeWidth={2.2} />
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-[11.5px] font-medium text-white/75">
        ¿Recordaste tu contraseña?{" "}
        <Link href="/login" className="auth-link font-semibold">
          Inicia sesión
        </Link>
      </p>
    </div>
  );
}
