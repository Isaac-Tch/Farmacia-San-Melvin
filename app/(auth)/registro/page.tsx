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
      image="/img/doctor.jpg"
      imageAlt="Farmacéutica atendiendo una consulta en línea"
    >
      <AuthForm mode="register" />
    </AuthSplit>
  );
}
