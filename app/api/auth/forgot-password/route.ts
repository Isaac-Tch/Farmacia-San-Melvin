import { NextResponse } from "next/server";

import {
  createResetToken,
  RESET_TOKEN_MINUTES,
} from "@/lib/auth";
import { sendPasswordResetEmail } from "@/lib/email";
import { getSupabaseAdmin } from "@/lib/supabase";

type ForgotBody = {
  email?: string;
};

const lastRequestByEmail = new Map<string, number>();
const COOLDOWN_MS = 60 * 1000;

const genericMessage =
  "Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.";

export async function POST(request: Request) {
  let body: ForgotBody;

  try {
    body = (await request.json()) as ForgotBody;
  } catch {
    return NextResponse.json({ message: "Solicitud inválida." }, { status: 400 });
  }

  const email = body.email?.trim().toLowerCase() ?? "";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { message: "Ingresa un correo electrónico válido." },
      { status: 400 },
    );
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return NextResponse.json(
      { message: "La recuperación de contraseña no está disponible." },
      { status: 503 },
    );
  }

  try {
    const { data: user } = await admin
      .from("usuario")
      .select("id_usuario,nombre,correo,contrasena")
      .eq("correo", email)
      .maybeSingle();

    if (user?.id_usuario && typeof user.contrasena === "string") {
      const now = Date.now();
      const lastRequest = lastRequestByEmail.get(email) ?? 0;

      if (now - lastRequest > COOLDOWN_MS) {
        lastRequestByEmail.set(email, now);

        const token = createResetToken({
          userId: Number(user.id_usuario),
          email: user.correo,
          currentPasswordHash: user.contrasena,
        });

        const configuredUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
        const origin = configuredUrl || new URL(request.url).origin;
        const resetUrl = new URL("/restablecer", origin);
        resetUrl.searchParams.set("token", token);

        const result = await sendPasswordResetEmail({
          to: user.correo,
          name: user.nombre,
          resetUrl: resetUrl.toString(),
          expiresInMinutes: RESET_TOKEN_MINUTES,
        });

        const isDevelopment = process.env.NODE_ENV !== "production";

        return NextResponse.json({
          message: genericMessage,
          ...(isDevelopment && result.devLink
            ? { devLink: result.devLink }
            : {}),
        });
      }
    }

    return NextResponse.json({ message: genericMessage });
  } catch (error) {
    console.error("[forgot-password]", error);
    return NextResponse.json({ message: genericMessage });
  }
}
