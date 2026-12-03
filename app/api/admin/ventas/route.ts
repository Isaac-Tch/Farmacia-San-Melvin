import { NextResponse } from "next/server";

import type { OrderStatus, PaymentStatus } from "@/lib/types";
import { getSupabaseAdmin } from "@/lib/supabase";

type SalePayload = {
  id?: number;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
};

const orderStatuses: OrderStatus[] = ["Pendiente", "Completada"];
const paymentStatuses: PaymentStatus[] = ["Pendiente", "Completado"];

export async function PATCH(request: Request) {
  const admin = getSupabaseAdmin();

  if (!admin) {
    return NextResponse.json(
      { message: "No se pudo conectar con Supabase Admin." },
      { status: 500 },
    );
  }

  let body: SalePayload;
  try {
    body = (await request.json()) as SalePayload;
  } catch {
    return NextResponse.json({ message: "Datos inválidos." }, { status: 400 });
  }

  const id = Number(body.id);
  if (!id) {
    return NextResponse.json(
      { message: "Falta el ID de la venta." },
      { status: 400 },
    );
  }

  if (!body.status || !orderStatuses.includes(body.status)) {
    return NextResponse.json(
      { message: "El estado del pedido no es válido." },
      { status: 400 },
    );
  }

  if (!body.paymentStatus || !paymentStatuses.includes(body.paymentStatus)) {
    return NextResponse.json(
      { message: "El estado del pago no es válido." },
      { status: 400 },
    );
  }

  const saleResponse = await admin
    .from("ventas")
    .update({ estado: body.status })
    .eq("id_ventas", id)
    .select("id_ventas,estado")
    .maybeSingle();

  if (saleResponse.error) {
    return NextResponse.json(
      {
        message:
          saleResponse.error.message ?? "No se pudo actualizar la venta.",
      },
      { status: 500 },
    );
  }

  if (!saleResponse.data) {
    return NextResponse.json(
      { message: "La venta no existe." },
      { status: 404 },
    );
  }

  const paymentResponse = await admin
    .from("pagos")
    .update({ estado: body.paymentStatus })
    .eq("id_venta", id)
    .select("id_pago,estado");

  if (paymentResponse.error) {
    return NextResponse.json(
      {
        message:
          paymentResponse.error.message ?? "No se pudo actualizar el pago.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({
    message: "Pedido y pago actualizados correctamente.",
    sale: saleResponse.data,
    payments: paymentResponse.data ?? [],
  });
}
