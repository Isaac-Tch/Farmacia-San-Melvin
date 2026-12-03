import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { getSupabaseAdmin } from "@/lib/supabase";

type CategoryPayload = {
  id?: number;
  name?: string;
  description?: string;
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

  let body: CategoryPayload;
  try {
    body = (await request.json()) as CategoryPayload;
  } catch {
    return NextResponse.json({ message: "Datos inválidos." }, { status: 400 });
  }

  const name = body.name?.trim() ?? "";
  if (name.length < 2) {
    return NextResponse.json(
      { message: "Escribe el nombre de la categoría." },
      { status: 400 },
    );
  }

  const { data, error } = await admin
    .from("categoria")
    .insert({
      nombrecategoria: name,
      descripcion:
        body.description?.trim() ||
        "Cuidado y bienestar para toda la familia.",
      estado: body.active !== false,
    })
    .select("id_categoria,nombrecategoria,descripcion,estado")
    .single();

  if (error || !data) {
    return NextResponse.json(
      {
        message:
          error?.code === "23505"
            ? "Ya existe una categoría con ese nombre."
            : error?.message ?? "No se pudo crear la categoría.",
      },
      { status: error?.code === "23505" ? 409 : 500 },
    );
  }

  revalidatePath("/admin/categorias");
  revalidatePath("/admin/productos");
  revalidatePath("/productos");

  return NextResponse.json({ message: "Categoría creada.", category: data });
}

export async function PATCH(request: Request) {
  const admin = getSupabaseAdmin();
  if (!admin) {
    return NextResponse.json(
      { message: "No se pudo conectar con Supabase Admin." },
      { status: 500 },
    );
  }

  let body: CategoryPayload;
  try {
    body = (await request.json()) as CategoryPayload;
  } catch {
    return NextResponse.json({ message: "Datos inválidos." }, { status: 400 });
  }

  const id = Number(body.id);
  if (!id) {
    return NextResponse.json(
      { message: "Falta el ID de la categoría." },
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
    updates.nombrecategoria = name;
  }
  if (body.description !== undefined) {
    updates.descripcion =
      body.description.trim() || "Cuidado y bienestar para toda la familia.";
  }
  if (body.active !== undefined) updates.estado = body.active;

  if (!Object.keys(updates).length) {
    return NextResponse.json(
      { message: "No hay cambios para guardar." },
      { status: 400 },
    );
  }

  const { data, error } = await admin
    .from("categoria")
    .update(updates)
    .eq("id_categoria", id)
    .select("id_categoria,nombrecategoria,descripcion,estado")
    .single();

  if (error || !data) {
    return NextResponse.json(
      {
        message:
          error?.code === "23505"
            ? "Ya existe una categoría con ese nombre."
            : error?.message ?? "No se pudo actualizar la categoría.",
      },
      { status: error?.code === "23505" ? 409 : 500 },
    );
  }

  revalidatePath("/admin/categorias");
  revalidatePath("/admin/productos");
  revalidatePath("/productos");

  return NextResponse.json({
    message: "Categoría actualizada.",
    category: data,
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
      { message: "Falta el ID de la categoría." },
      { status: 400 },
    );
  }

  const { count } = await admin
    .from("producto")
    .select("id_producto", { count: "exact", head: true })
    .eq("id_categoria", id);

  if ((count ?? 0) > 0) {
    return NextResponse.json(
      {
        message:
          "No se puede eliminar: la categoría todavía tiene productos asociados. Muévelos o desactiva la categoría.",
      },
      { status: 409 },
    );
  }

  const { error } = await admin
    .from("categoria")
    .delete()
    .eq("id_categoria", id);

  if (error) {
    return NextResponse.json(
      { message: error.message ?? "No se pudo eliminar la categoría." },
      { status: 500 },
    );
  }

  revalidatePath("/admin/categorias");
  revalidatePath("/admin/productos");
  revalidatePath("/productos");

  return NextResponse.json({ message: "Categoría eliminada." });
}
