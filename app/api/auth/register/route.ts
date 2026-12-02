import { NextResponse } from "next/server";

import { hashPassword, sessionCookie } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { SessionUser } from "@/lib/types";

type RegisterBody = {
  name?: string;
  email?: string;
  password?: string;
};

type RoleRow = { id_rol: number; nombre_rol: string };

export async function POST(request: Request) {
  let body: RegisterBody;

  try {
    body = (await request.json()) as RegisterBody;
  } catch {
    return NextResponse.json(
      { message: "Solicitud inválida." },
      { status: 400 },
    );
  }

  const name = body.name?.trim() ?? "";
  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";

  if (name.length < 3) {
    return NextResponse.json(
      { message: "Ingresa tu nombre completo." },
      { status: 400 },
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { message: "Ingresa un correo electrónico válido." },
      { status: 400 },
    );
  }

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

  const admin = getSupabaseAdmin();
  if (!admin) {
    return NextResponse.json(
      { message: "El registro no está disponible en este momento." },
      { status: 503 },
    );
  }

  try {
    const { data: existingUser } = await admin
      .from("usuario")
      .select("id_usuario")
      .eq("correo", email)
      .maybeSingle();

    if (existingUser) {
      return NextResponse.json(
        { message: "Ese correo ya está registrado." },
        { status: 409 },
      );
    }

    const { data: roles } = await admin
      .from("roles")
      .select("id_rol,nombre_rol");

    const clientRole = (roles as RoleRow[] | null)?.find(
      (role) =>
        role.nombre_rol.toLowerCase() === "cliente" ||
        role.nombre_rol.toLowerCase() === "customer",
    );

    if (!clientRole) {
      return NextResponse.json(
        { message: "La configuración de roles no está disponible." },
        { status: 500 },
      );
    }

    const { data: createdUser, error } = await admin
      .from("usuario")
      .insert({
        nombre: name,
        correo: email,
        contrasena: hashPassword(password),
        id_rol: clientRole.id_rol,
      })
      .select("id_usuario,nombre,correo")
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { message: "Ese correo ya está registrado." },
          { status: 409 },
        );
      }
      console.error("[register]", error);
      return NextResponse.json(
        { message: "No pudimos crear tu cuenta. Intenta nuevamente." },
        { status: 500 },
      );
    }

    const user: SessionUser = {
      id: Number(createdUser.id_usuario),
      name: createdUser.nombre,
      email: createdUser.correo,
      role: "Cliente",
    };

    const response = NextResponse.json({
      message: "Tu cuenta fue creada correctamente.",
      user,
      redirect: "/cuenta",
    });

    response.cookies.set(sessionCookie(user));
    return response;
  } catch (error) {
    console.error("[register]", error);
    return NextResponse.json(
      { message: "No pudimos crear tu cuenta. Intenta nuevamente." },
      { status: 500 },
    );
  }
}
