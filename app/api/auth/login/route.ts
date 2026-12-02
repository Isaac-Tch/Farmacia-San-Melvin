import { NextResponse } from "next/server";
import {
  hashPassword,
  sessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { SessionUser } from "@/lib/types";

type LoginBody = {
  email?: string;
  password?: string;
  remember?: boolean;
};

type RoleRelation = { nombre_rol: string } | { nombre_rol: string }[] | null;

function resolveRole(relation: RoleRelation, idRol?: number) {
  const role = Array.isArray(relation) ? relation[0] : relation;
  const name = role?.nombre_rol?.toLowerCase();

  if (idRol === 2 || name === "admin" || name === "administrador") {
    return "Administrador" as const;
  }
  return "Cliente" as const;
}

export async function POST(request: Request) {
  let body: LoginBody;

  try {
    body = (await request.json()) as LoginBody;
  } catch {
    return NextResponse.json(
      { message: "Solicitud inválida." },
      { status: 400 },
    );
  }

  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";

  if (!email || !password) {
    return NextResponse.json(
      { message: "Ingresa tu correo y contraseña." },
      { status: 400 },
    );
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { message: "No se pudo conectar con la base de datos." },
      { status: 500 },
    );
  }

  let user: SessionUser | null = null;

  try {
    const { data } = await supabase
      .from("usuario")
      .select(
        "id_usuario,nombre,correo,contrasena,id_rol,roles(nombre_rol)",
      )
      .eq("correo", email)
      .maybeSingle();

    if (
      data &&
      typeof data.contrasena === "string" &&
      verifyPassword(password, data.contrasena)
    ) {
      // Si el usuario tenía contraseña en texto plano, la encripta automáticamente en Supabase
      if (!data.contrasena.startsWith("scrypt$")) {
        await supabase
          .from("usuario")
          .update({ contrasena: hashPassword(password) })
          .eq("id_usuario", data.id_usuario);
      }

      user = {
        id: Number(data.id_usuario),
        name: data.nombre,
        email: data.correo,
        role: resolveRole(data.roles as RoleRelation, Number(data.id_rol)),
      };
    }
  } catch {
    return NextResponse.json(
      { message: "Error al verificar las credenciales." },
      { status: 500 },
    );
  }

  if (!user) {
    return NextResponse.json(
      { message: "El correo o la contraseña no son correctos." },
      { status: 401 },
    );
  }

  const response = NextResponse.json({
    message: "Bienvenido de nuevo.",
    user,
    redirect: user.role === "Administrador" ? "/admin" : "/cuenta",
    demo: false,
  });

  response.cookies.set(sessionCookie(user, body.remember !== false));
  return response;
}