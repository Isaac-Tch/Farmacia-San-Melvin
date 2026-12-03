"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";

import { useCart } from "@/components/cart/cart-provider";
import { Icon } from "@/components/ui/icons";
import { formatPrice } from "@/lib/format";
import type { SessionUser } from "@/lib/types";

type CheckoutOrder = {
  orderNumber: string;
  total: number;
  delivery: string;
  payment: string;
  estimated: string;
  demo?: boolean;
};

type CartPageProps = {
  user: SessionUser | null;
};

type DeliveryType = "standard" | "express";

const COUPON_CODE = "SANMELVIN10";
const FREE_SHIPPING = 50;
const EXPRESS_SHIPPING = 4.9;

const paymentOptions = [
  {
    value: "Tarjeta de crédito/débito",
    label: "Tarjeta",
    description: "Pago seguro al confirmar",
    icon: "credit-card" as const,
  },
  {
    value: "Transferencia bancaria",
    label: "Transferencia",
    description: "Recibe los datos por correo",
    icon: "chart" as const,
  },
  {
    value: "Efectivo contra entrega",
    label: "Contra entrega",
    description: "Paga al recibir tu pedido",
    icon: "bag" as const,
  },
];

export function CartPage({ user }: CartPageProps) {
  const {
    items,
    hydrated,
    subtotal,
    itemCount,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [couponInput, setCouponInput] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponMessage, setCouponMessage] = useState("");
  const [delivery, setDelivery] = useState<DeliveryType>("standard");
  const [payment, setPayment] = useState(paymentOptions[0].value);
  const [customerName, setCustomerName] = useState(user?.name ?? "");
  const [customerEmail, setCustomerEmail] = useState(user?.email ?? "");
  const [customerPhone, setCustomerPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [terms, setTerms] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [order, setOrder] = useState<CheckoutOrder | null>(null);

  useEffect(() => {
    if (order) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [order]);

  const discount = couponApplied ? subtotal * 0.1 : 0;
  const shipping =
    delivery === "standard" || subtotal >= FREE_SHIPPING ? 0 : EXPRESS_SHIPPING;
  const total = Math.max(subtotal - discount + shipping, 0);
  const missingForFreeShipping = Math.max(FREE_SHIPPING - subtotal, 0);
  const shippingProgress = Math.min((subtotal / FREE_SHIPPING) * 100, 100);

  const applyCoupon = () => {
    if (couponInput.trim().toUpperCase() === COUPON_CODE) {
      setCouponApplied(true);
      setCouponMessage("¡Cupón aplicado! Tienes 10% de descuento.");
      return;
    }

    setCouponApplied(false);
    setCouponMessage("El código no es válido. Intenta con SANMELVIN10.");
  };

  const submitOrder = async (event: FormEvent) => {
    event.preventDefault();
    if (!terms || items.length === 0) return;

    setStatus("loading");
    setErrorMessage("");

    try {
      const fullAddress = `${address.trim()}, ${city.trim()}${
        reference.trim() ? ` (${reference.trim()})` : ""
      }`;

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
          })),
          customer: {
            name: customerName,
            email: customerEmail,
            phone: customerPhone,
          },
          delivery: fullAddress,
          deliveryType: delivery,
          payment,
          notes,
          coupon: couponApplied ? COUPON_CODE : null,
        }),
      });

      const data = (await response.json()) as {
        message?: string;
        order?: CheckoutOrder;
      };

      if (!response.ok || !data.order) {
        throw new Error(data.message ?? "No pudimos confirmar tu pedido.");
      }

      setOrder(data.order);
      clearCart();
      setStatus("idle");
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Ocurrió un error inesperado. Inténtalo de nuevo.",
      );
    }
  };

  if (!hydrated) {
    return (
      <div className="shell py-12">
        <div className="skeleton h-10 w-56 rounded-xl" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_.7fr]">
          <div className="space-y-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="skeleton h-32 rounded-2xl bg-mist"
              />
            ))}
          </div>
          <div className="skeleton h-80 rounded-2xl bg-mist" />
        </div>
      </div>
    );
  }

  if (order) {
    return (
      <section className="shell py-12 lg:py-16">
        <div className="mx-auto max-w-2xl">
          <div className="relative overflow-hidden rounded-[30px] border border-line bg-white p-7 text-center shadow-[0_25px_70px_-40px_rgba(11,47,74,.4)] sm:p-10">
            <div className="absolute -right-14 -top-14 h-40 w-40 rounded-full bg-brand-soft" />
            <div className="absolute -bottom-20 -left-16 h-44 w-44 rounded-full bg-mint/60" />
            <div className="relative">
              <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-brand text-white shadow-[0_16px_35px_-16px_rgba(15,118,110,.7)]">
                <Icon name="check" size={36} />
              </span>
              <p className="eyebrow mt-6 justify-center">Pedido confirmado</p>
              <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.045em] text-navy sm:text-5xl">
                ¡Gracias, {customerName.split(" ")[0] || "por tu compra"}!
              </h1>
              <p className="mx-auto mt-3 max-w-md text-[15px] leading-6 text-muted">
                Hemos recibido tu pedido en línea. Te enviaremos un correo con
                los detalles y el seguimiento a {customerEmail}.
              </p>

              <div className="mt-7 grid gap-2.5 rounded-2xl border border-line bg-cream/50 p-4 text-left sm:grid-cols-2">
                <div className="rounded-xl bg-white p-3">
                  <p className="text-[11.5px] font-extrabold uppercase tracking-[0.14em] text-muted">
                    Número de pedido
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-navy">
                    {order.orderNumber}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3">
                  <p className="text-[11.5px] font-extrabold uppercase tracking-[0.14em] text-muted">
                    Total del pedido
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-brand">
                    {formatPrice(order.total)}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3">
                  <p className="text-[11.5px] font-extrabold uppercase tracking-[0.14em] text-muted">
                    Dirección de envío
                  </p>
                  <p className="mt-1 text-[13.5px] font-bold text-navy">
                    {order.delivery}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3">
                  <p className="text-[11.5px] font-extrabold uppercase tracking-[0.14em] text-muted">
                    Pago
                  </p>
                  <p className="mt-1 text-[13.5px] font-bold text-navy">
                    {order.payment}
                  </p>
                </div>
              </div>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-[13px] font-semibold text-brand">
                <Icon name="clock" size={12} />
                {order.estimated}
              </p>

              <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
                <Link href="/productos" className="btn btn-primary">
                  Seguir comprando
                  <Icon name="arrow-right" size={15} />
                </Link>
                <Link href="/cuenta" className="btn btn-secondary">
                  Ver mis pedidos
                </Link>
              </div>
              <p className="mt-5 text-[11.5px] text-muted">
                Guarda tu número de pedido para cualquier consulta. También
                puedes escribirnos a hola@sanmelvin.com.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="shell py-14 lg:py-20">
        <div className="mx-auto flex max-w-xl flex-col items-center text-center">
          <span className="grid h-24 w-24 place-items-center rounded-full bg-brand-soft text-brand">
            <Icon name="bag" size={38} />
          </span>
          <p className="eyebrow mt-6">Tu carrito</p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.045em] text-navy sm:text-5xl">
            Aún no tienes productos aquí.
          </h1>
          <p className="mt-3 max-w-md text-[15px] leading-6 text-muted">
            Explora nuestro catálogo y encuentra todo lo que necesitas para
            cuidar de ti y de tu familia.
          </p>
          <Link href="/productos" className="btn btn-primary mt-6">
            Explorar el catálogo
            <Icon name="arrow-right" size={15} />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <>
      <div className="border-b border-line bg-[#f5f9f7]">
        <div className="shell py-8 lg:py-10">
          <nav className="flex items-center gap-1.5 text-[12.5px] font-semibold text-muted">
            <Link href="/" className="transition hover:text-brand">
              Inicio
            </Link>
            <Icon name="chevron-right" size={10} />
            <span className="text-navy">Carrito</span>
          </nav>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Casi es tuyo</p>
              <h1 className="mt-2.5 font-display text-[clamp(2.2rem,4vw,3.4rem)] font-semibold tracking-[-0.05em] text-navy">
                Tu carrito
              </h1>
            </div>
            <p className="text-[13.5px] font-semibold text-muted">
              {itemCount} {itemCount === 1 ? "producto" : "productos"} ·{" "}
              {formatPrice(subtotal)}
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={submitOrder}
        className="shell grid items-start gap-6 py-8 lg:grid-cols-[1.22fr_.78fr] lg:py-11"
      >
        <div className="space-y-5">
          <section className="overflow-hidden rounded-2xl border border-line bg-white">
            <div className="flex items-center justify-between border-b border-line px-4 py-3.5 sm:px-5">
              <h2 className="text-[14.5px] font-extrabold text-navy">
                Productos ({itemCount})
              </h2>
              <button
                type="button"
                onClick={clearCart}
                className="flex items-center gap-1 text-[12.5px] font-bold text-muted transition hover:text-coral"
              >
                <Icon name="trash" size={12} />
                Vaciar
              </button>
            </div>
            <div className="divide-y divide-line px-4 sm:px-5">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="flex gap-3 py-4 sm:gap-4"
                >
                  <Link
                    href={`/productos/${item.slug}`}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-sand sm:h-24 sm:w-24"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/productos/${item.slug}`}
                          className="line-clamp-2 text-[14.5px] font-extrabold leading-5 text-navy transition hover:text-brand sm:text-[16px]"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-1 text-[12.5px] text-muted">
                          {formatPrice(item.price)} por unidad
                        </p>
                        <p className="mt-1 inline-flex items-center gap-1 text-[11.5px] font-bold text-brand">
                          <span className="h-1 w-1 rounded-full bg-brand" />
                          Disponible · Envío en 24h
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-muted transition hover:bg-coral-soft hover:text-coral"
                        aria-label={`Eliminar ${item.name}`}
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    </div>
                    <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-2">
                      <div className="flex items-center rounded-lg border border-line">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          className="grid h-8 w-8 place-items-center text-navy transition hover:text-brand"
                          aria-label="Disminuir cantidad"
                        >
                          <Icon name="minus" size={13} />
                        </button>
                        <span className="w-7 text-center text-[13.5px] font-extrabold text-navy">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          className="grid h-8 w-8 place-items-center text-navy transition hover:text-brand disabled:opacity-30"
                          aria-label="Aumentar cantidad"
                          disabled={item.quantity >= item.stock}
                        >
                          <Icon name="plus" size={13} />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-[11.5px] font-semibold text-muted">
                          Subtotal
                        </p>
                        <p className="text-sm font-extrabold text-navy">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <div className="flex flex-col items-start justify-between gap-2 border-t border-line bg-cream/40 px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
              <p className="flex items-center gap-2 text-[12.5px] font-semibold text-navy">
                <Icon name="truck" size={14} className="text-brand" />
                {missingForFreeShipping > 0
                  ? `Agrega ${formatPrice(missingForFreeShipping)} más y obtén envío exprés gratis`
                  : "¡Felicidades! Tienes envío exprés gratis a domicilio"}
              </p>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-line sm:w-28">
                <div
                  className="h-full rounded-full bg-brand"
                  style={{ width: `${shippingProgress}%` }}
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white p-4 sm:p-5">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-soft text-brand">
                <Icon name="truck" size={15} />
              </span>
              <div>
                <h2 className="text-[14.5px] font-extrabold text-navy">
                  Envío a domicilio y datos de contacto
                </h2>
                <p className="mt-0.5 text-[12px] text-muted">
                  Selecciona la velocidad de entrega para tu pedido en línea
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="relative cursor-pointer">
                <input
                  type="radio"
                  name="delivery"
                  value="standard"
                  checked={delivery === "standard"}
                  onChange={() => setDelivery("standard")}
                  className="peer sr-only"
                />
                <span className="flex h-full items-start gap-2.5 rounded-xl border border-line p-3 transition peer-checked:border-brand peer-checked:bg-brand-soft/50">
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-mist text-brand peer-checked:bg-white">
                    <Icon name="truck" size={14} />
                  </span>
                  <span>
                    <span className="block text-[13px] font-extrabold text-navy">
                      Envío estándar a domicilio
                    </span>
                    <span className="mt-1 block text-[11.5px] leading-4 text-muted">
                      24 a 48 horas · Gratis
                    </span>
                  </span>
                  <span className="ml-auto mt-0.5 h-3.5 w-3.5 rounded-full border-2 border-line bg-white peer-checked:border-brand" />
                </span>
              </label>
              <label className="relative cursor-pointer">
                <input
                  type="radio"
                  name="delivery"
                  value="express"
                  checked={delivery === "express"}
                  onChange={() => setDelivery("express")}
                  className="peer sr-only"
                />
                <span className="flex h-full items-start gap-2.5 rounded-xl border border-line p-3 transition peer-checked:border-brand peer-checked:bg-brand-soft/50">
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-mist text-brand">
                    <Icon name="clock" size={14} />
                  </span>
                  <span>
                    <span className="block text-[13px] font-extrabold text-navy">
                      Envío exprés prioritario
                    </span>
                    <span className="mt-1 block text-[11.5px] leading-4 text-muted">
                      {subtotal >= FREE_SHIPPING
                        ? "Gratis en tu compra · Hoy"
                        : `${formatPrice(EXPRESS_SHIPPING)} · Entrega en 24h`}
                    </span>
                  </span>
                </span>
              </label>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-bold text-navy">
                  Nombre completo
                </span>
                <input
                  required
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                  placeholder="Tu nombre"
                  className="field h-10 text-[14px]"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-bold text-navy">
                  Correo electrónico
                </span>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(event) => setCustomerEmail(event.target.value)}
                  placeholder="tu@correo.com"
                  className="field h-10 text-[14px]"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-bold text-navy">
                  Teléfono
                </span>
                <input
                  required
                  value={customerPhone}
                  onChange={(event) => setCustomerPhone(event.target.value)}
                  placeholder="+503 7000-0000"
                  className="field h-10 text-[14px]"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-bold text-navy">
                  Ciudad / Municipio
                </span>
                <input
                  required
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  placeholder="San Salvador"
                  className="field h-10 text-[14px]"
                />
              </label>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-[1.25fr_.75fr]">
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-bold text-navy">
                  Dirección exacta de entrega
                </span>
                <input
                  required
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="Colonia, calle, número de casa o apartamento"
                  className="field h-10 text-[14px]"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-bold text-navy">
                  Punto de referencia
                </span>
                <input
                  value={reference}
                  onChange={(event) => setReference(event.target.value)}
                  placeholder="Opcional"
                  className="field h-10 text-[14px]"
                />
              </label>
            </div>

            <label className="mt-3 block">
              <span className="mb-1.5 block text-[12px] font-bold text-navy">
                Notas para tu pedido <span className="font-medium text-muted">(opcional)</span>
              </span>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Instrucciones de entrega..."
                rows={2}
                className="field resize-none text-[14px]"
              />
            </label>
          </section>

          <section className="rounded-2xl border border-line bg-white p-4 sm:p-5">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-soft text-brand">
                <Icon name="credit-card" size={15} />
              </span>
              <div>
                <h2 className="text-[14.5px] font-extrabold text-navy">
                  Método de pago
                </h2>
                <p className="mt-0.5 text-[12px] text-muted">
                  Elige cómo prefieres pagar.
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {paymentOptions.map((option) => (
                <label key={option.value} className="relative cursor-pointer">
                  <input
                    type="radio"
                    name="payment"
                    value={option.value}
                    checked={payment === option.value}
                    onChange={() => setPayment(option.value)}
                    className="peer sr-only"
                  />
                  <span className="flex h-full flex-col rounded-xl border border-line p-3 transition peer-checked:border-brand peer-checked:bg-brand-soft/50">
                    <Icon
                      name={option.icon}
                      size={16}
                      className="text-brand"
                    />
                    <span className="mt-2 text-[13px] font-extrabold text-navy">
                      {option.label}
                    </span>
                    <span className="mt-0.5 text-[11px] text-muted">
                      {option.description}
                    </span>
                  </span>
                </label>
              ))}
            </div>

            <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl bg-mist/70 p-3 text-[11.5px] leading-4 text-muted">
              <input
                type="checkbox"
                required
                checked={terms}
                onChange={(event) => setTerms(event.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-brand"
              />
              <span>
                Acepto los términos y condiciones y la política de privacidad de
                Farmacia San Melvin. Confirmo que la información proporcionada
                es correcta.
              </span>
            </label>
          </section>
        </div>

        <aside className="lg:sticky lg:top-5">
          <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_18px_45px_-34px_rgba(11,47,74,.35)]">
            <div className="border-b border-line bg-cream/60 px-5 py-4">
              <h2 className="font-display text-2xl font-semibold tracking-[-0.03em] text-navy">
                Resumen de compra
              </h2>
            </div>
            <div className="space-y-3 p-5">
              <div className="flex items-center justify-between text-[13.5px]">
                <span className="text-muted">Subtotal</span>
                <span className="font-bold text-navy">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-[13.5px]">
                <span className="text-muted">Envío</span>
                <span className="font-bold text-brand">
                  {shipping === 0 ? "Gratis" : formatPrice(shipping)}
                </span>
              </div>
              {couponApplied ? (
                <div className="flex items-center justify-between text-[13.5px]">
                  <span className="text-brand">Descuento (10%)</span>
                  <span className="font-bold text-brand">
                    -{formatPrice(discount)}
                  </span>
                </div>
              ) : null}
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="text-muted">IVA incluido</span>
                <span className="font-semibold text-navy">
                  {formatPrice(total - total / 1.15)}
                </span>
              </div>

              <div className="border-t border-dashed border-line pt-3">
                <label
                  htmlFor="coupon"
                  className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-navy"
                >
                  ¿Tienes un cupón?
                </label>
                <div className="mt-2 flex gap-1.5">
                  <input
                    id="coupon"
                    value={couponInput}
                    onChange={(event) => setCouponInput(event.target.value)}
                    placeholder="Código de descuento"
                    className="field h-9 min-w-0 flex-1 text-[13px]"
                  />
                  <button
                    type="button"
                    onClick={applyCoupon}
                    className="rounded-lg bg-navy px-3 text-[12.5px] font-bold text-white transition hover:bg-brand"
                  >
                    Aplicar
                  </button>
                </div>
                {couponMessage ? (
                  <p
                    className={`mt-2 flex items-start gap-1 text-[11.5px] leading-4 ${
                      couponApplied ? "text-brand" : "text-coral"
                    }`}
                  >
                    <Icon
                      name={couponApplied ? "check-circle" : "alert"}
                      size={11}
                      className="mt-0.5 shrink-0"
                    />
                    {couponMessage}
                  </p>
                ) : null}
              </div>

              <div className="border-t border-line pt-3">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-[14px] font-extrabold text-navy">Total</p>
                    <p className="mt-0.5 text-[11.5px] text-muted">
                      IVA incluido
                    </p>
                  </div>
                  <p className="font-display text-[2rem] font-semibold leading-none text-navy">
                    {formatPrice(total)}
                  </p>
                </div>
              </div>

              {status === "error" ? (
                <div
                  className="flex items-start gap-2 rounded-xl bg-coral-soft p-2.5 text-[12px] leading-4 text-coral"
                  role="alert"
                >
                  <Icon name="alert" size={13} className="mt-0.5 shrink-0" />
                  {errorMessage}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={status === "loading" || !terms}
                className="btn btn-primary h-12 w-full rounded-xl"
              >
                {status === "loading" ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Confirmando...
                  </>
                ) : (
                  <>
                    Confirmar pedido
                    <Icon name="arrow-right" size={15} />
                  </>
                )}
              </button>
              <p className="flex items-center justify-center gap-1.5 text-[11.5px] text-muted">
                <Icon name="shield" size={11} className="text-brand" />
                Transacción protegida y encriptada
              </p>
              <Link
                href="/productos"
                className="flex items-center justify-center gap-1 pt-1 text-[12.5px] font-bold text-brand transition hover:text-brand-dark"
              >
                <Icon name="chevron-left" size={11} />
                Seguir comprando
              </Link>
            </div>
          </div>

          <div className="mt-3 rounded-2xl border border-line bg-white p-4">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-mist text-brand">
                <Icon name="help" size={15} />
              </span>
              <div>
                <p className="text-[12.5px] font-extrabold text-navy">
                  ¿Necesitas ayuda?
                </p>
                <a
                  href="tel:+50322501100"
                  className="mt-0.5 block text-[11.5px] font-semibold text-brand"
                >
                  +503 2250-1100
                </a>
              </div>
            </div>
          </div>
        </aside>
      </form>
    </>
  );
}