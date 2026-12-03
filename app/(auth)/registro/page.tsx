import type { Metadata } from "next";

import { AuthForm } from "@/components/auth/auth-form";
import { AuthSplit } from "@/components/auth/auth-split";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description: "Crea tu cuenta en Farmacia San Melvin.",
};

export default function RegisterPage() {
  return (
    <AuthSplit
      video="/videos/auth-register.mp4"
      poster="/videos/auth-register.jpg"
      videoLabel="Consulta médica y receta en una farmacia"
    >
      <AuthForm mode="register" />
    </AuthSplit>
  );
}
