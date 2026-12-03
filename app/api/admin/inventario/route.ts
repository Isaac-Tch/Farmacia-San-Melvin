import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { getSupabaseAdmin } from "@/lib/supabase";

type InventoryPayload = {
  action?: "restock" | "resolve-alert";
  productId?: number;
  alertId?: number;
  quantity?: number;
};

function isResolved(status: string | null | undefined) {
  const normalized = (status ?? "").trim().toLowerCase();
  return ["atendida", "atendido", "resuelta", "resuelto", "resolved"].includes(
    normalized,
  );
}

export async function PATCH(request: Request) {
  const admin = getSupabaseAdmin();

  if (!admin) {
    return NextResponse.json(
      { message: "No se pudo conectar con Supabase Admin." },
      { status: 500 },
    );
  }

  let body: InventoryPayload;
  try {
    body = (await request.json()) as InventoryPayload;
  } catch {
    return NextResponse.json({ message: "Datos inválidos." }, { status: 400 });
  }

  if (body.action === "resolve-alert") {
    const alertId = Number(body.alertId);
    const productId = Number(body.productId);

    if (!alertId && !productId) {
      return NextResponse.json(
        { message: "Falta la alerta que deseas resolver." },
        { status: 400 },
      );
    }

    let query = admin
      .from("alertas_stock")
      .update({ estado: "Atendida" })
      .select("id_alerta");

    query = alertId
      ? query.eq("id_alerta", alertId)
      : query.eq("id_producto", productId);

    const { data, error } = await query;

    if (error) {
      return NextResponse.json(
        {
          message: error.message ?? "No se pudo resolver la alerta.",
        },
        { status: 500 },
      );
    }

    revalidatePath("/admin/inventario");
    revalidatePath("/admin");

    return NextResponse.json({
      message: "Alerta marcada como atendida.",
      resolved: data?.length ?? 0,
    });
  }

  if (body.action !== "restock") {
    return NextResponse.json(
      { message: "Acción de inventario no válida." },
      { status: 400 },
    );
  }

  const productId = Number(body.productId);
  const quantity = Math.floor(Number(body.quantity));

  if (!productId || !Number.isFinite(quantity) || quantity <= 0) {
    return NextResponse.json(
      { message: "Indica una cantidad válida para reponer." },
      { status: 400 },
    );
  }

  const { data: product, error: productError } = await admin
    .from("producto")
    .select("id_producto,nombre,existencia,existencia_minima")
    .eq("id_producto", productId)
    .maybeSingle();

  if (productError || !product) {
    return NextResponse.json(
      { message: "El producto no existe." },
      { status: 404 },
    );
  }

  const nextStock = Number(product.existencia ?? 0) + quantity;
  const { data: updated, error } = await admin
    .from("producto")
    .update({ existencia: nextStock })
    .eq("id_producto", productId)
    .select("id_producto,nombre,existencia,existencia_minima")
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { message: error?.message ?? "No se pudo actualizar la existencia." },
      { status: 500 },
    );
  }

  let resolvedAlerts = 0;
  if (nextStock > Number(updated.existencia_minima ?? 0)) {
    const { data: alerts } = await admin
      .from("alertas_stock")
      .select("id_alerta,estado")
      .eq("id_producto", productId);
    const openAlerts = (alerts ?? [])
      .filter((alert) => !isResolved(alert.estado))
      .map((alert) => Number(alert.id_alerta));

    if (openAlerts.length) {
      const { data: resolved } = await admin
        .from("alertas_stock")
        .update({ estado: "Atendida" })
        .in("id_alerta", openAlerts)
        .select("id_alerta");
      resolvedAlerts = resolved?.length ?? 0;
    }
  }

  revalidatePath("/admin/inventario");
  revalidatePath("/admin");
  revalidatePath("/productos");

  return NextResponse.json({
    message: `Entrada registrada: +${quantity} unidades de ${updated.nombre}.`,
    product: updated,
    resolvedAlerts,
  });
}
