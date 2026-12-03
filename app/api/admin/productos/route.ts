import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { getSupabaseAdmin } from "@/lib/supabase";

type ProductPayload = {
  id?: number;
  name?: string;
  description?: string;
  image?: string;
  price?: number;
  stock?: number;
  minStock?: number;
  categoryId?: number;
};

export async function POST(request: Request) {
  const admin = getSupabaseAdmin();
  if (!admin) {
    return NextResponse.json(
      { message: "No se pudo conectar con Supabase Admin." },
      { status: 500 },
    );
  }

  let body: ProductPayload;
  try {
    body = (await request.json()) as ProductPayload;
  } catch {
    return NextResponse.json({ message: "Datos inválidos." }, { status: 400 });
  }

  const name = body.name?.trim() ?? "";
  const price = Number(body.price);
  const stock = Math.max(0, Math.floor(Number(body.stock ?? 0)));
  const minStock = Math.max(0, Math.floor(Number(body.minStock ?? 5)));
  const categoryId = Number(body.categoryId);

  if (name.length < 3 || !Number.isFinite(price) || price <= 0 || !categoryId) {
    return NextResponse.json(
      { message: "Completa nombre, categoría y un precio válido." },
      { status: 400 },
    );
  }

  const session = await getSession();
  const baseSlug = slugify(name);
  const uniqueSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

  const { data, error } = await admin
    .from("producto")
    .insert({
      nombre: name,
      slug: uniqueSlug,
      descripcion: body.description?.trim() || "Producto disponible en Farmacia San Melvin.",
      imagen_url: body.image?.trim() || "/products/p1.jpg",
      precio: Number(price.toFixed(2)),
      existencia: stock,
      existencia_minima: minStock,
      id_categoria: categoryId,
      id_usuario: session?.id ?? 1,
    })
    .select(
      "id_producto,nombre,slug,descripcion,imagen_url,precio,existencia,existencia_minima,id_categoria",
    )
    .single();

  if (error || !data) {
    return NextResponse.json(
      { message: error?.message ?? "No se pudo guardar el producto." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    message: "Producto creado en Supabase.",
    product: data,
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

  let body: ProductPayload;
  try {
    body = (await request.json()) as ProductPayload;
  } catch {
    return NextResponse.json({ message: "Datos inválidos." }, { status: 400 });
  }

  const id = Number(body.id);
  if (!id) {
    return NextResponse.json(
      { message: "Falta el ID del producto a editar." },
      { status: 400 },
    );
  }

  const updates: Record<string, unknown> = {};
  if (body.name?.trim()) updates.nombre = body.name.trim();
  if (body.description !== undefined) updates.descripcion = body.description.trim();
  if (body.image !== undefined) updates.imagen_url = body.image.trim();
  if (body.price !== undefined && Number(body.price) > 0) {
    updates.precio = Number(Number(body.price).toFixed(2));
  }
  if (body.stock !== undefined && Number(body.stock) >= 0) {
    updates.existencia = Math.floor(Number(body.stock));
  }
  if (body.minStock !== undefined && Number(body.minStock) >= 0) {
    updates.existencia_minima = Math.floor(Number(body.minStock));
  }
  if (body.categoryId !== undefined && Number(body.categoryId) > 0) {
    updates.id_categoria = Number(body.categoryId);
  }

  const { data, error } = await admin
    .from("producto")
    .update(updates)
    .eq("id_producto", id)
    .select(
      "id_producto,nombre,slug,descripcion,imagen_url,precio,existencia,existencia_minima,id_categoria",
    )
    .single();

  if (error || !data) {
    return NextResponse.json(
      { message: error?.message ?? "No se pudo actualizar el producto." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    message: "Producto actualizado correctamente.",
    product: data,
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
      { message: "Falta el ID del producto a eliminar." },
      { status: 400 },
    );
  }

  const { count: saleCount, error: saleError } = await admin
    .from("detalle_venta")
    .select("id_detalleventa", { count: "exact", head: true })
    .eq("id_producto", id);

  if (saleError) {
    return NextResponse.json(
      { message: saleError.message ?? "No se pudo validar el producto." },
      { status: 500 },
    );
  }

  if ((saleCount ?? 0) > 0) {
    return NextResponse.json(
      {
        message:
          "No se puede eliminar: el producto forma parte del historial de ventas. Puedes dejarlo agotado o editar su información.",
      },
      { status: 409 },
    );
  }

  await Promise.all([
    admin.from("alertas_stock").delete().eq("id_producto", id),
    admin.from("resena").delete().eq("id_producto", id),
  ]);

  const { error } = await admin.from("producto").delete().eq("id_producto", id);

  if (error) {
    return NextResponse.json(
      {
        message:
          error.code === "23503"
            ? "No se puede eliminar porque tiene registros relacionados."
            : error.message ?? "No se pudo eliminar el producto.",
      },
      { status: error.code === "23503" ? 409 : 500 },
    );
  }

  return NextResponse.json({ message: "Producto eliminado correctamente." });
}
