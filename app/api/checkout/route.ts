import { getSession, hashPassword } from "@/lib/auth";
import { getCatalog } from "@/lib/catalog";
import { getSupabaseAdmin } from "@/lib/supabase";

type CheckoutBody = {
  items?: Array<{ productId?: number; quantity?: number }>;
  customer?: {
    name?: string;
    email?: string;
    phone?: string;
  };
  delivery?: string;
  deliveryType?: "home" | "standard" | "express";
  payment?: string;
  notes?: string;
  coupon?: string | null;
};

const FREE_SHIPPING = 50;
const HOME_SHIPPING = 4.9;
const COUPON_CODE = "SANMELVIN10";

export async function POST(request: Request) {
  let body: CheckoutBody;

  try {
    body = (await request.json()) as CheckoutBody;
  } catch {
    return Response.json(
      { message: "El cuerpo de la solicitud no es válido." },
      { status: 400 },
    );
  }

  const customer = {
    name: body.customer?.name?.trim() ?? "",
    email: body.customer?.email?.trim().toLowerCase() ?? "",
    phone: body.customer?.phone?.trim() ?? "",
  };

  if (customer.name.length < 3) {
    return Response.json(
      { message: "Ingresa un nombre y apellido válidos." },
      { status: 400 },
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
    return Response.json(
      { message: "Ingresa un correo electrónico válido." },
      { status: 400 },
    );
  }

  if (!body.items?.length || body.items.length > 50) {
    return Response.json(
      { message: "Tu carrito está vacío o contiene demasiados productos." },
      { status: 400 },
    );
  }

  const isExpressHome =
    body.deliveryType === "home" || body.deliveryType === "express";

  if (isExpressHome && (!body.delivery || body.delivery.length < 10)) {
    return Response.json(
      { message: "Agrega una dirección de entrega completa." },
      { status: 400 },
    );
  }

  const requestItems = body.items.map((item) => ({
    productId: Number(item.productId),
    quantity: Math.floor(Number(item.quantity)),
  }));

  if (
    requestItems.some(
      (item) =>
        !Number.isFinite(item.productId) ||
        !Number.isFinite(item.quantity) ||
        item.quantity < 1,
    )
  ) {
    return Response.json(
      { message: "Uno de los productos del carrito no es válido." },
      { status: 400 },
    );
  }

  const { products } = await getCatalog();
  const normalizedItems = [];

  for (const item of requestItems) {
    const product = products.find((entry) => entry.id === item.productId);

    if (!product) {
      return Response.json(
        { message: "Uno de los productos ya no está disponible." },
        { status: 409 },
      );
    }

    if (item.quantity > product.stock) {
      return Response.json(
        {
          message: `Solo quedan ${product.stock} unidades de ${product.name}.`,
        },
        { status: 409 },
      );
    }

    normalizedItems.push({
      product,
      quantity: item.quantity,
      subtotal: Number((product.price * item.quantity).toFixed(2)),
    });
  }

  const subtotal = Number(
    normalizedItems
      .reduce((sum, item) => sum + item.subtotal, 0)
      .toFixed(2),
  );
  const couponApplied = body.coupon?.trim().toUpperCase() === COUPON_CODE;
  const discount = couponApplied ? Number((subtotal * 0.1).toFixed(2)) : 0;
  const shipping =
    isExpressHome && subtotal < FREE_SHIPPING ? HOME_SHIPPING : 0;
  const total = Number((subtotal - discount + shipping).toFixed(2));
  const session = await getSession();
  const payment = body.payment?.trim() || "Tarjeta de crédito/débito";
  const deliveryLabel = body.delivery?.trim()
    ? body.delivery.trim()
    : "Envío estándar a domicilio (farmacia en línea)";

  const demoOrderNumber = `SM-${Date.now().toString().slice(-6)}`;
  let orderNumber = demoOrderNumber;
  let persisted = false;

  const admin = getSupabaseAdmin();

  if (admin) {
    try {
      let userId = session?.id ?? null;

      const { data: existingUser } = await admin
        .from("usuario")
        .select("id_usuario")
        .eq("correo", customer.email)
        .maybeSingle();

      if (existingUser?.id_usuario) {
        userId = Number(existingUser.id_usuario);
      } else {
        const { data: createdUser } = await admin
          .from("usuario")
          .insert({
            nombre: customer.name,
            correo: customer.email,
            contrasena: hashPassword(crypto.randomUUID()),
            id_rol: 1,
          })
          .select("id_usuario")
          .single();

        if (createdUser?.id_usuario) {
          userId = Number(createdUser.id_usuario);
        }
      }

      if (userId) {
        // 1. Registrar el carrito cerrado y su detalle en Supabase
        const { data: cartRow } = await admin
          .from("carrito")
          .insert({ id_usuario: userId, estado: false })
          .select("id_carrito")
          .single();

        if (cartRow?.id_carrito) {
          await admin.from("detalle_carrito").insert(
            normalizedItems.map((item) => ({
              id_carrito: Number(cartRow.id_carrito),
              id_producto: item.product.id,
              cantidad: item.quantity,
              precio: item.product.price,
            })),
          );
        }

        // 2. Registrar la venta, el detalle (dispara trg_restar_existencia) y el pago
        const { data: sale, error: saleError } = await admin
          .from("ventas")
          .insert({
            id_usuario: userId,
            total,
            estado: "Pendiente",
            direccion_entrega: deliveryLabel,
          })
          .select("id_ventas")
          .single();

        if (!saleError && sale?.id_ventas) {
          const saleId = Number(sale.id_ventas);

          const { error: detailError } = await admin
            .from("detalle_venta")
            .insert(
              normalizedItems.map((item) => ({
                id_venta: saleId,
                id_producto: item.product.id,
                cantidad: item.quantity,
                precio: item.product.price,
                subtotal: item.subtotal,
              })),
            );

          if (!detailError) {
            await admin.from("pagos").insert({
              id_venta: saleId,
              monto: total,
              metodopago: payment,
              estado: "Completado",
            });

            orderNumber = `SM-${String(saleId).padStart(4, "0")}`;
            persisted = true;
          }
        }
      }
    } catch {
      persisted = false;
    }
  }

  return Response.json({
    message: persisted
      ? "Tu pedido fue registrado correctamente."
      : "Pedido confirmado en modo demostración.",
    order: {
      orderNumber,
      total,
      delivery: deliveryLabel,
      payment,
      estimated: isExpressHome
        ? "Entrega estimada mañana antes de las 18:00"
        : "Entrega en línea programada en 24 a 48 horas",
      demo: !persisted,
    },
    summary: {
      subtotal,
      discount,
      shipping,
      coupon: couponApplied ? COUPON_CODE : null,
    },
  });
}