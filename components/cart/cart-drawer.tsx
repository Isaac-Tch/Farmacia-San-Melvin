"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";

import { Logo } from "@/components/brand/logo";
import { useCart } from "@/components/cart/cart-provider";
import { Icon } from "@/components/ui/icons";
import { formatPrice, getDiscount } from "@/lib/format";

const FREE_SHIPPING = 50;

export function CartDrawer() {
  const {
    isOpen,
    closeCart,
    items,
    itemCount,
    subtotal,
    updateQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (!isOpen) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCart();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const missingForFreeShipping = Math.max(FREE_SHIPPING - subtotal, 0);
  const progress = Math.min((subtotal / FREE_SHIPPING) * 100, 100);

  return (
    <div className="fixed inset-0 z-[90]">
      <button
        type="button"
        className="absolute inset-0 bg-navy/45 backdrop-blur-[2px]"
        onClick={closeCart}
        aria-label="Cerrar carrito"
      />

      <aside
        className="animate-drawer absolute right-0 top-0 flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <Logo size="compact" />
            <h2
              id="cart-drawer-title"
              className="mt-2 font-display text-2xl font-semibold tracking-[-0.04em] text-navy"
            >
              Carrito{" "}
              <span className="font-sans text-xs font-bold text-muted">
                ({itemCount})
              </span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="grid h-10 w-10 place-items-center rounded-full border border-line text-navy transition hover:border-brand hover:bg-brand-soft hover:text-brand"
            aria-label="Cerrar carrito"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-mist text-brand">
              <Icon name="bag" size={34} />
            </span>
            <h3 className="mt-5 font-display text-2xl font-semibold text-navy">
              Tu carrito está esperando
            </h3>
            <p className="mt-2 max-w-xs text-sm leading-6 text-muted">
              Encuentra medicamentos, vitaminas y cuidado para la piel en un
              solo lugar.
            </p>
            <Link
              href="/productos"
              onClick={closeCart}
              className="btn btn-primary mt-6"
            >
              Explorar productos
              <Icon name="arrow-right" size={16} />
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-line bg-mist px-5 py-3.5">
              <div className="flex items-center justify-between gap-3 text-[14px] font-semibold text-navy">
                <span>
                  {missingForFreeShipping > 0
                    ? `Te faltan ${formatPrice(missingForFreeShipping)} para envío gratis`
                    : "¡Tienes envío gratis!"}
                </span>
                <Icon name="truck" size={17} className="text-brand" />
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
                <div
                  className="h-full rounded-full bg-brand transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-2">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="flex gap-3 border-b border-line py-4 last:border-0"
                >
                  <Link
                    href={`/productos/${item.slug}`}
                    onClick={closeCart}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-sand"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/productos/${item.slug}`}
                          onClick={closeCart}
                          className="line-clamp-2 text-[16px] font-bold leading-5 text-navy transition hover:text-brand"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-1 text-xs font-semibold text-brand">
                          {formatPrice(item.price)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-muted transition hover:bg-coral-soft hover:text-coral"
                        aria-label={`Quitar ${item.name}`}
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center rounded-lg border border-line bg-white">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="grid h-7 w-7 place-items-center text-navy transition hover:text-brand"
                          aria-label="Disminuir cantidad"
                        >
                          <Icon name="minus" size={13} />
                        </button>
                        <span className="w-6 text-center text-[14px] font-extrabold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="grid h-7 w-7 place-items-center text-navy transition hover:text-brand disabled:opacity-30"
                          aria-label="Aumentar cantidad"
                          disabled={item.quantity >= item.stock}
                        >
                          <Icon name="plus" size={13} />
                        </button>
                      </div>
                      <span className="text-xs font-extrabold text-navy">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="border-t border-line bg-white px-5 pb-6 pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted">Subtotal</p>
                  {items[0] && getDiscount(items[0].price) > 0 ? (
                    <p className="mt-1 text-[14px] font-semibold text-brand">
                      Incluye descuentos de temporada
                    </p>
                  ) : null}
                </div>
                <p className="font-display text-2xl font-semibold text-navy">
                  {formatPrice(subtotal)}
                </p>
              </div>
              <p className="mt-1 text-[14px] leading-5 text-muted">
                Envío calculado en el siguiente paso. Entrega a domicilio en
                todo El Salvador.
              </p>
              <Link
                href="/carrito"
                onClick={closeCart}
                className="btn btn-primary mt-4 w-full"
              >
                Ver carrito y finalizar
                <Icon name="arrow-right" size={16} />
              </Link>
              <button
                type="button"
                onClick={closeCart}
                className="mt-2 w-full py-2 text-center text-xs font-bold text-muted transition hover:text-brand"
              >
                Seguir comprando
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
