import type { Metadata } from "next";

import { AuthForm } from "@/components/auth/auth-form";
import { AuthSplit } from "@/components/auth/auth-split";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description: "Accede a tu cuenta de Farmacia San Melvin.",
};

type LoginPageProps = {
  searchParams: Promise<{ reset?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { reset } = await searchParams;

  return (
    <AuthSplit
      image="/img/p9-new.jpg"
      imageAlt="Interior de una farmacia moderna con productos de cuidado personal"
    >
      <AuthForm
        mode="login"
        initialNotice={
          reset === "ok"
            ? "Tu contraseña se actualizó correctamente. Ya puedes iniciar sesión."
            : ""
        }
      />
    </AuthSplit>
  );
}
