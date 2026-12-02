import type { Metadata } from "next";

import { AuthCard } from "@/components/auth/auth-card";
import { CheckEmailPanel } from "@/components/auth/check-email-panel";

export const metadata: Metadata = {
  title: "Revisa tu correo",
  description: "Te enviamos un enlace seguro para restablecer tu contraseña.",
};

type CheckEmailPageProps = {
  searchParams: Promise<{ email?: string }>;
};

export default async function CheckEmailPage({
  searchParams,
}: CheckEmailPageProps) {
  const { email } = await searchParams;

  return (
    <AuthCard>
      <CheckEmailPanel email={email?.trim() ?? ""} />
    </AuthCard>
  );
}
