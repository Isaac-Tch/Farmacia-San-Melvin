"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { AuthField } from "@/components/auth/auth-field";
import { Icon } from "@/components/ui/icons";

type AuthFormProps = {
  mode: "login" | "register";
  initialNotice?: string;
};

type ApiResponse = {
  message?: string;
  redirect?: string;
  user?: { name: string; role: string };
};

export function AuthForm({ mode, initialNotice = "" }: AuthFormProps) {
  const router = useRouter();
  const isLogin = mode === "login";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [terms, setTerms] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(initialNotice);

  const hasMinLength = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const hasLetter = /[a-zA-ZáéíóúÁÉÍÓÚñÑ]/.test(password);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!isLogin) {
      if (name.trim().length < 3) {
        setError("Ingresa tu nombre completo.");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError("Ingresa un correo electrónico válido.");
        return;
      }
      if (!hasMinLength || !hasNumber || !hasLetter) {
        setError(
          "La contraseña debe tener al menos 8 caracteres e incluir números y letras.",
        );
        return;
      }
      if (password !== confirmPassword) {
        setError("Las contraseñas no coinciden.");
        return;
      }
      if (!terms) {
        setError("Debes aceptar los términos y la política de privacidad.");
        return;
      }
    }

    setLoading(true);

    try {
      const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
      const body = isLogin
        ? { email: email.trim().toLowerCase(), password, remember }
        : {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
          };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json()) as ApiResponse;

      if (!response.ok) {
        throw new Error(data.message ?? "No pudimos completar la solicitud.");
      }

      const firstName = data.user?.name?.split(" ")[0];
      setNotice(
        isLogin
          ? `Bienvenido de nuevo${firstName ? `, ${firstName}` : ""}. Redirigiendo…`
          : "Tu cuenta fue creada correctamente. Redirigiendo…",
      );

      router.push(data.redirect ?? "/cuenta");
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Ocurrió un error inesperado.",
      );
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <h1 className="font-sans text-[clamp(2.4rem,4.4vw,3.1rem)] font-extrabold leading-[1.02] tracking-[-0.04em] text-white">
        {isLogin ? "Iniciar sesión" : "Crear cuenta"}
      </h1>

      {notice ? (
        <div
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#2ee6c8]/20 bg-[#2ee6c8]/10 px-3.5 py-3 text-[14.5px] leading-5 text-[#aaf8ec]"
          role="status"
        >
          <Icon name="check-circle" size={16} className="mt-0.5 shrink-0" />
          {notice}
        </div>
      ) : null}

      <form onSubmit={submit} className="mt-8 space-y-3.5">
        {!isLogin ? (
          <AuthField
            icon="user"
            label="Nombre completo"
            name="name"
            autoComplete="name"
            placeholder="Nombre completo"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            minLength={3}
          />
        ) : null}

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
        />

        <AuthField
          icon="lock"
          label="Contraseña"
          type="password"
          name="password"
          autoComplete={isLogin ? "current-password" : "new-password"}
          placeholder="Tu contraseña"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          revealable
          required
          minLength={isLogin ? undefined : 8}
        />

        {!isLogin ? (
          <AuthField
            icon="lock"
            label="Repetir contraseña"
            type="password"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Repetir contraseña"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            revealable
            required
          />
        ) : null}

        {isLogin ? (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="flex cursor-pointer items-center gap-2.5 text-[15.5px] font-medium text-white/85">
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
                className="h-[18px] w-[18px] cursor-pointer rounded-[5px] border-white/20 bg-transparent accent-[#10e3c5]"
              />
              Recordarme
            </label>
            <Link
              href="/recuperar"
              className="text-[15.5px] font-medium text-[#2ee6c8] underline decoration-[#2ee6c8]/70 underline-offset-[3px] transition hover:text-white"
            >
              Olvidé mi contraseña
            </Link>
          </div>
        ) : (
          <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-[14.5px] leading-[1.45] text-white/85">
            <input
              type="checkbox"
              checked={terms}
              onChange={(event) => setTerms(event.target.checked)}
              className="mt-0.5 h-[18px] w-[18px] shrink-0 cursor-pointer rounded-[5px] accent-[#10e3c5]"
              required
            />
            <span>
              Acepto los{" "}
              <Link href="/contacto#terminos" className="auth-link">
                términos y condiciones
              </Link>{" "}
              y la{" "}
              <Link href="/contacto#privacidad" className="auth-link">
                política de privacidad
              </Link>{" "}
              de Farmacia San Melvin.
            </span>
          </label>
        )}

        {error ? (
          <div
            className="flex items-start gap-2.5 rounded-xl border border-coral/20 bg-coral/10 px-3.5 py-3 text-[14.5px] leading-5 text-[#ffc3ce]"
            role="alert"
          >
            <Icon name="alert" size={16} className="mt-0.5 shrink-0" />
            {error}
          </div>
        ) : null}

        <div className="pt-1">
          <button type="submit" disabled={loading} className="auth-btn">
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#043531]/30 border-t-[#043531]" />
                Procesando…
              </>
            ) : (
              <>
                {isLogin ? "Acceder" : "Registrarme"}
                <Icon name="arrow-right" size={19} strokeWidth={2.2} />
              </>
            )}
          </button>
        </div>
      </form>

      {isLogin ? (
        <>
          <div className="mt-7 flex items-center gap-3">
            <span className="h-px flex-1 bg-white/15" />
            <p className="text-center text-[14.5px] font-medium text-white/75">
              ¿No tienes una cuenta?{" "}
              <Link href="/registro" className="auth-link font-semibold">
                Crear cuenta
              </Link>
            </p>
            <span className="h-px flex-1 bg-white/15" />
          </div>

          <div className="mt-5 text-center">
            <Link
              href="/productos"
              className="text-[14.5px] font-medium text-[#2ee6c8] underline decoration-[#2ee6c8]/70 underline-offset-[3px] transition hover:text-white"
            >
              Comprar sin registrarme
            </Link>
          </div>
        </>
      ) : (
        <p className="mt-7 text-center text-[14.5px] font-medium text-white/75">
          ¿Ya tienes una cuenta?{" "}
          <Link href="/login" className="auth-link font-semibold">
            Inicia sesión
          </Link>
        </p>
      )}
    </div>
  );
}
