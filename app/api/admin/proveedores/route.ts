import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { getSupabaseAdmin } from "@/lib/supabase";

type SupplierPayload = {
  id?: number;
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  active?: boolean;
};

export async function POST(request: Request) {
  const admin = getSupabaseAdmin();
  if (!admin) {
    return NextResponse.json(
      { message: "No se pudo conectar con Supabase Admin." },
      { status: 500 },
    );
  }

  let body: SupplierPayload;
  try {
    body = (await request.json()) as SupplierPayload;
  } catch {
    return NextResponse.json({ message: "Datos inválidos." }, { status: 400 });
  }

  const name = body.name?.trim() ?? "";
  if (name.length < 2) {
    return NextResponse.json(
      { message: "Escribe el nombre del proveedor." },
      { status: 400 },
    );
  }

  const { data, error } = await admin
    .from("proveedores")
    .insert({
      nombre: name,
      telefono: body.phone?.trim() || null,
      correo: body.email?.trim() || null,
      direccion: body.address?.trim() || null,
      estado: body.active !== false,
    })
    .select("id_proveedor,nombre,telefono,correo,direccion,estado")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { message: error?.message ?? "No se pudo crear el proveedor." },
      { status: 500 },
    );
  }

  revalidatePath("/admin/proveedores");

  return NextResponse.json({ message: "Proveedor creado.", supplier: data });
}

export async function PATCH(request: Request) {
  const admin = getSupabaseAdmin();
  if (!admin) {
    return NextResponse.json(
      { message: "No se pudo conectar con Supabase Admin." },
      { status: 500 },
    );
  }

  let body: SupplierPayload;
  try {
    body = (await request.json()) as SupplierPayload;
  } catch {
    return NextResponse.json({ message: "Datos inválidos." }, { status: 400 });
  }

  const id = Number(body.id);
  if (!id) {
    return NextResponse.json(
      { message: "Falta el ID del proveedor." },
      { status: 400 },
    );
  }

  const updates: Record<string, unknown> = {};
  if (body.name !== undefined) {
    const name = body.name.trim();
    if (name.length < 2) {
      return NextResponse.json(
        { message: "Escribe un nombre válido." },
        { status: 400 },
      );
    }
    updates.nombre = name;
  }
  if (body.phone !== undefined) updates.telefono = body.phone.trim() || null;
  if (body.email !== undefined) updates.correo = body.email.trim() || null;
  if (body.address !== undefined) {
    updates.direccion = body.address.trim() || null;
  }
  if (body.active !== undefined) updates.estado = body.active;

  if (!Object.keys(updates).length) {
    return NextResponse.json(
      { message: "No hay cambios para guardar." },
      { status: 400 },
    );
  }

  const { data, error } = await admin
    .from("proveedores")
    .update(updates)
    .eq("id_proveedor", id)
    .select("id_proveedor,nombre,telefono,correo,direccion,estado")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { message: error?.message ?? "No se pudo actualizar el proveedor." },
      { status: 500 },
    );
  }

  revalidatePath("/admin/proveedores");

  return NextResponse.json({
    message: "Proveedor actualizado.",
    supplier: data,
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
      { message: "Falta el ID del proveedor." },
      { status: 400 },
    );
  }

  const { error } = await admin
    .from("proveedores")
    .delete()
    .eq("id_proveedor", id);

  if (error) {
    return NextResponse.json(
      {
        message:
          error.code === "23503"
            ? "No se puede eliminar: el proveedor tiene registros relacionados."
            : error.message ?? "No se pudo eliminar el proveedor.",
      },
      { status: error.code === "23503" ? 409 : 500 },
    );
  }

  revalidatePath("/admin/proveedores");

  return NextResponse.json({ message: "Proveedor eliminado." });
}
