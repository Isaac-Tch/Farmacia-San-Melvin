import { NextResponse } from "next/server";

import {
  hashPassword,
  passwordFingerprint,
  readResetToken,
} from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

type ResetBody = {
  token?: string;
  password?: string;
};

export async function POST(request: Request) {
  let body: ResetBody;

  try {
    body = (await request.json()) as ResetBody;
  } catch {
    return NextResponse.json({ message: "Solicitud inválida." }, { status: 400 });
  }

  const password = body.password ?? "";

  if (
    password.length < 8 ||
    !/\d/.test(password) ||
    !/[a-zA-ZáéíóúÁÉÍÓÚñÑ]/.test(password)
  ) {
    return NextResponse.json(
      {
        message:
          "La contraseña debe tener al menos 8 caracteres e incluir números y letras.",
      },
      { status: 400 },
    );
  }

  const claims = readResetToken(body.token);

  if (!claims) {
    return NextResponse.json(
      { message: "El enlace no es válido o ya venció. Solicita uno nuevo." },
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
      .select("id_usuario,correo,contrasena")
      .eq("id_usuario", claims.userId)
      .maybeSingle();

    if (
      !user ||
      user.correo?.toLowerCase() !== claims.email ||
      typeof user.contrasena !== "string" ||
      passwordFingerprint(user.contrasena) !== claims.passwordFingerprint
    ) {
      return NextResponse.json(
        {
          message:
            "Este enlace ya fue utilizado o venció. Solicita uno nuevo para continuar.",
        },
        { status: 400 },
      );
    }

    const { error } = await admin
      .from("usuario")
      .update({ contrasena: hashPassword(password) })
      .eq("id_usuario", claims.userId);

    if (error) {
      return NextResponse.json(
        { message: "No pudimos actualizar tu contraseña. Intenta nuevamente." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      message: "Tu contraseña se actualizó correctamente.",
      redirect: "/login?reset=ok",
    });
  } catch (error) {
    console.error("[reset-password]", error);
    return NextResponse.json(
      { message: "No pudimos actualizar tu contraseña. Intenta nuevamente." },
      { status: 500 },
    );
  }
}
