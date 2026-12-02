import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { Icon } from "@/components/ui/icons";
import { readResetToken } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Nueva contraseña",
  description: "Crea una nueva contraseña para tu cuenta San Melvin.",
};

type ResetPasswordPageProps = {
  searchParams: Promise<{ token?: string }>;
};

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const { token } = await searchParams;
  const claims = readResetToken(token);

  if (!claims || !token) {
    return (
      <AuthCard>
        <div className="text-center">
          <span className="mx-auto grid h-[86px] w-[86px] place-items-center rounded-full border border-coral/25 bg-coral/10 text-[#ff9fb0]">
            <Icon name="alert" size={36} strokeWidth={1.9} />
          </span>
          <h1 className="mt-7 font-sans text-[clamp(2rem,4.2vw,2.9rem)] font-extrabold leading-[1.05] tracking-[-0.035em] text-white">
            Enlace no válido
          </h1>
          <p className="mx-auto mt-4 max-w-[440px] text-[13.5px] leading-6 text-white/60">
            Este enlace venció, ya fue utilizado o no es correcto. Solicita uno
            nuevo para crear tu contraseña.
          </p>
          <div className="my-7 border-t border-white/15" />
          <Link href="/recuperar" className="auth-btn">
            Solicitar un nuevo enlace
            <Icon name="arrow-right" size={19} strokeWidth={2.2} />
          </Link>
          <p className="mt-6 text-[11.5px] font-medium text-white/75">
            ¿Recordaste tu contraseña?{" "}
            <Link href="/login" className="auth-link font-semibold">
              Inicia sesión
            </Link>
          </p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <ResetPasswordForm token={token} />
    </AuthCard>
  );
}
