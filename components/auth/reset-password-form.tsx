"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { AuthField } from "@/components/auth/auth-field";
import { Icon } from "@/components/ui/icons";

type ResetPasswordFormProps = {
  token: string;
};

type ResetResponse = {
  message?: string;
  redirect?: string;
};

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (
      password.length < 8 ||
      !/\d/.test(password) ||
      !/[a-zA-ZáéíóúÁÉÍÓÚñÑ]/.test(password)
    ) {
      setError(
        "La contraseña debe tener al menos 8 caracteres e incluir números y letras.",
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await response.json()) as ResetResponse;

      if (!response.ok) {
        throw new Error(data.message ?? "No pudimos actualizar tu contraseña.");
      }

      setSuccess(true);
      window.setTimeout(() => {
        router.push(data.redirect ?? "/login?reset=ok");
        router.refresh();
      }, 1600);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "No pudimos actualizar tu contraseña. Intenta nuevamente.",
      );
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="py-4 text-center">
        <span className="mx-auto grid h-[86px] w-[86px] place-items-center rounded-full border border-[#2ee6c8]/35 bg-[#0a5a51] text-[#2ee6c8] shadow-[0_0_46px_rgba(46,230,200,0.2)]">
          <Icon name="check-circle" size={40} strokeWidth={1.8} />
        </span>
        <h1 className="mt-7 font-sans text-[clamp(2rem,4.2vw,2.9rem)] font-extrabold leading-[1.05] tracking-[-0.035em] text-white">
          Contraseña actualizada
        </h1>
        <p className="mx-auto mt-4 max-w-[400px] text-[16.5px] leading-6 text-white/60">
          Tu contraseña se guardó correctamente. Te estamos redirigiendo al
          inicio de sesión…
        </p>
        <div className="mt-8 flex items-center justify-center gap-2 text-[14px] font-semibold text-[#2ee6c8]">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#2ee6c8]/25 border-t-[#2ee6c8]" />
          Redirigiendo
        </div>
      </div>
    );
  }

  return (
    <div className="text-center">
      <span className="mx-auto grid h-[86px] w-[86px] place-items-center rounded-full border border-[#2ee6c8]/20 bg-[#0c5b52] text-white shadow-[0_0_46px_rgba(46,230,200,0.18)]">
        <Icon name="lock" size={36} strokeWidth={1.9} />
      </span>

      <h1 className="mt-7 font-sans text-[clamp(2rem,4.2vw,2.9rem)] font-extrabold leading-[1.05] tracking-[-0.035em] text-white">
        Nueva contraseña
      </h1>
      <p className="mx-auto mt-4 max-w-[440px] text-[16.5px] leading-6 text-white/60">
        Crea una nueva contraseña para acceder a tu cuenta.
      </p>

      <div className="my-7 border-t border-white/15" />

      <form onSubmit={submit} className="space-y-3.5 text-left">
        <AuthField
          icon="lock"
          label="Nueva contraseña"
          type="password"
          name="password"
          autoComplete="new-password"
          placeholder="Nueva contraseña"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          revealable
          required
          minLength={8}
          autoFocus
        />
        <AuthField
          icon="lock"
          label="Repetir nueva contraseña"
          type="password"
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="Repetir nueva contraseña"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          revealable
          required
        />

        <p className="text-center text-[13.5px] leading-4 text-white/50">
          Mínimo 8 caracteres, incluye números y letras.
        </p>

        {error ? (
          <div
            className="flex items-start gap-2.5 rounded-xl border border-coral/20 bg-coral/10 px-3.5 py-3 text-[14.5px] leading-5 text-[#ffc3ce]"
            role="alert"
          >
            <Icon name="alert" size={16} className="mt-0.5 shrink-0" />
            {error}
          </div>
        ) : null}

        <div className="pt-1.5">
          <button type="submit" disabled={loading} className="auth-btn">
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#043531]/30 border-t-[#043531]" />
                Guardando…
              </>
            ) : (
              <>
                Guardar contraseña
                <Icon name="arrow-right" size={19} strokeWidth={2.2} />
              </>
            )}
          </button>
        </div>
      </form>

      <p className="mt-6 text-[14.5px] font-medium text-white/75">
        ¿Recordaste tu contraseña?{" "}
        <Link href="/login" className="auth-link font-semibold">
          Inicia sesión
        </Link>
      </p>
    </div>
  );
}
