import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { getSession, hashPassword } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

type UserPayload = {
  id?: number;
  name?: string;
  email?: string;
  password?: string;
  roleId?: number;
};

type RoleRelation =
  | { nombre_rol: string }
  | { nombre_rol: string }[]
  | null;

type UserRow = {
  id_usuario: number;
  nombre: string;
  correo: string;
  fecha_registro: string | null;
  id_rol: number | null;
  roles?: RoleRelation;
};

function passwordIsValid(password: string) {
  return (
    password.length >= 8 &&
    /\d/.test(password) &&
    /[a-zA-ZáéíóúÁÉÍÓÚñÑ]/.test(password)
  );
}

function emailIsValid(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function roleExists(roleId: number) {
  const admin = getSupabaseAdmin();
  if (!admin) return false;

  const { data } = await admin
    .from("roles")
    .select("id_rol")
    .eq("id_rol", roleId)
    .maybeSingle();

  return Boolean(data);
}

function roleName(row: UserRow) {
  const relation = Array.isArray(row.roles) ? row.roles[0] : row.roles;
  return relation?.nombre_rol ?? "Cliente";
}

function mapUser(row: UserRow) {
  return {
    id_usuario: row.id_usuario,
    nombre: row.nombre,
    correo: row.correo,
    fecha_registro: row.fecha_registro,
    id_rol: row.id_rol,
    rol: roleName(row),
  };
}

export async function POST(request: Request) {
  const admin = getSupabaseAdmin();
  if (!admin) {
    return NextResponse.json(
      { message: "No se pudo conectar con Supabase Admin." },
      { status: 500 },
    );
  }

  let body: UserPayload;
  try {
    body = (await request.json()) as UserPayload;
  } catch {
    return NextResponse.json({ message: "Datos inválidos." }, { status: 400 });
  }

  const name = body.name?.trim() ?? "";
  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";
  const roleId = Number(body.roleId);

  if (name.length < 3) {
    return NextResponse.json(
      { message: "Escribe el nombre completo del usuario." },
      { status: 400 },
    );
  }
  if (!emailIsValid(email)) {
    return NextResponse.json(
      { message: "Ingresa un correo electrónico válido." },
      { status: 400 },
    );
  }
  if (!passwordIsValid(password)) {
    return NextResponse.json(
      {
        message:
          "La contraseña debe tener al menos 8 caracteres e incluir números y letras.",
      },
      { status: 400 },
    );
  }
  if (!roleId || !(await roleExists(roleId))) {
    return NextResponse.json(
      { message: "Selecciona un rol válido." },
      { status: 400 },
    );
  }

  const { data, error } = await admin
    .from("usuario")
    .insert({
      nombre: name,
      correo: email,
      contrasena: hashPassword(password),
      id_rol: roleId,
    })
    .select(
      "id_usuario,nombre,correo,fecha_registro,id_rol,roles(nombre_rol)",
    )
    .single();

  if (error || !data) {
    return NextResponse.json(
      {
        message:
          error?.code === "23505"
            ? "Ese correo ya está registrado."
            : error?.message ?? "No se pudo crear el usuario.",
      },
      { status: error?.code === "23505" ? 409 : 500 },
    );
  }

  revalidatePath("/admin/usuarios");

  return NextResponse.json({
    message: "Usuario creado correctamente.",
    user: mapUser(data as unknown as UserRow),
  });
}

export async function PATCH(request: Request) {
  const admin = getSupabaseAdmin();
  if (!admin) {
    return NextResponse.json(
      { message: "No se pudo conectar con Supabase Admin." },
      { status: 500 },
    );
  }

  let body: UserPayload;
  try {
    body = (await request.json()) as UserPayload;
  } catch {
    return NextResponse.json({ message: "Datos inválidos." }, { status: 400 });
  }

  const id = Number(body.id);
  if (!id) {
    return NextResponse.json(
      { message: "Falta el ID del usuario." },
      { status: 400 },
    );
  }

  const { data: existing } = await admin
    .from("usuario")
    .select("id_usuario,id_rol")
    .eq("id_usuario", id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json(
      { message: "El usuario no existe." },
      { status: 404 },
    );
  }

  const updates: Record<string, unknown> = {};
  if (body.name !== undefined) {
    const name = body.name.trim();
    if (name.length < 3) {
      return NextResponse.json(
        { message: "Escribe un nombre válido." },
        { status: 400 },
      );
    }
    updates.nombre = name;
  }
  if (body.email !== undefined) {
    const email = body.email.trim().toLowerCase();
    if (!emailIsValid(email)) {
      return NextResponse.json(
        { message: "Ingresa un correo electrónico válido." },
        { status: 400 },
      );
    }
    updates.correo = email;
  }
  if (body.password) {
    if (!passwordIsValid(body.password)) {
      return NextResponse.json(
        {
          message:
            "La contraseña debe tener al menos 8 caracteres e incluir números y letras.",
        },
        { status: 400 },
      );
    }
    updates.contrasena = hashPassword(body.password);
  }
  if (body.roleId !== undefined) {
    const roleId = Number(body.roleId);
    if (!roleId || !(await roleExists(roleId))) {
      return NextResponse.json(
        { message: "Selecciona un rol válido." },
        { status: 400 },
      );
    }

    if (Number(existing.id_rol) === 2 && roleId !== 2) {
      const { count } = await admin
        .from("usuario")
        .select("id_usuario", { count: "exact", head: true })
        .eq("id_rol", 2);
      if ((count ?? 0) <= 1) {
        return NextResponse.json(
          {
            message:
              "No puedes quitar el rol de administrador al último administrador.",
          },
          { status: 409 },
        );
      }
    }

    updates.id_rol = roleId;
  }

  if (!Object.keys(updates).length) {
    return NextResponse.json(
      { message: "No hay cambios para guardar." },
      { status: 400 },
    );
  }

  const { data, error } = await admin
    .from("usuario")
    .update(updates)
    .eq("id_usuario", id)
    .select(
      "id_usuario,nombre,correo,fecha_registro,id_rol,roles(nombre_rol)",
    )
    .single();

  if (error || !data) {
    return NextResponse.json(
      {
        message:
          error?.code === "23505"
            ? "Ese correo ya está registrado."
            : error?.message ?? "No se pudo actualizar el usuario.",
      },
      { status: error?.code === "23505" ? 409 : 500 },
    );
  }

  revalidatePath("/admin/usuarios");

  return NextResponse.json({
    message: "Usuario actualizado correctamente.",
    user: mapUser(data as unknown as UserRow),
  });
}

export async function DELETE(request: Request) {
  const admin = getSupabaseAdmin();
  if (!admin) {
    return NextResponse.json(
      { message: "No se pudo conectar con Supabase Admin." },
      { status: 500 },
    );
  }

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) {
    return NextResponse.json(
      { message: "Falta el ID del usuario." },
      { status: 400 },
    );
  }

  const session = await getSession();
  if (session?.id === id) {
    return NextResponse.json(
      { message: "No puedes eliminar tu propia cuenta mientras la usas." },
      { status: 409 },
    );
  }

  const { data: target } = await admin
    .from("usuario")
    .select("id_usuario,id_rol")
    .eq("id_usuario", id)
    .maybeSingle();

  if (!target) {
    return NextResponse.json(
      { message: "El usuario no existe." },
      { status: 404 },
    );
  }

  if (Number(target.id_rol) === 2) {
    const { count } = await admin
      .from("usuario")
      .select("id_usuario", { count: "exact", head: true })
      .eq("id_rol", 2);
    if ((count ?? 0) <= 1) {
      return NextResponse.json(
        { message: "No puedes eliminar al último administrador." },
        { status: 409 },
      );
    }
  }

  const { error } = await admin
    .from("usuario")
    .delete()
    .eq("id_usuario", id);

  if (error) {
    return NextResponse.json(
      {
        message:
          error.code === "23503"
            ? "No se puede eliminar: el usuario tiene ventas u otros registros asociados."
            : error.message ?? "No se pudo eliminar el usuario.",
      },
      { status: error.code === "23503" ? 409 : 500 },
    );
  }

  revalidatePath("/admin/usuarios");

  return NextResponse.json({ message: "Usuario eliminado correctamente." });
}
