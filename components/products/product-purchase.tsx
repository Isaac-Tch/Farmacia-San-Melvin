"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { useCart } from "@/components/cart/cart-provider";
import { Icon } from "@/components/ui/icons";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductPurchase({ product }: { product: Product }) {
  const { addItem } = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const soldOut = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= product.minStock;

  useEffect(() => {
    if (!added) return;
    const timeout = window.setTimeout(() => setAdded(false), 1800);
    return () => window.clearTimeout(timeout);
  }, [added]);

  const handleAdd = () => {
    if (soldOut) return;
    addItem(product, quantity);
    setAdded(true);
  };

  const handleBuyNow = () => {
    if (soldOut) return;
    addItem(product, quantity);
    router.push("/carrito");
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] font-extrabold ${
            soldOut
              ? "bg-coral-soft text-coral"
              : lowStock
                ? "bg-amber-50 text-amber-700"
                : "bg-mint text-brand-deep"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              soldOut
                ? "bg-coral"
                : lowStock
                  ? "bg-amber-500"
                  : "bg-brand"
            }`}
          />
          {soldOut
            ? "Temporalmente agotado"
            : lowStock
              ? `Últimas ${product.stock} unidades`
              : "Disponible para entrega inmediata"}
        </span>
        <span className="text-[12px] font-semibold text-muted">
          Ref. SM-{String(product.id).padStart(3, "0")}
        </span>
      </div>

      <div className="mt-5 rounded-2xl border border-line bg-cream/45 p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[12px] font-extrabold uppercase tracking-[0.14em] text-muted">
              Cantidad
            </p>
            <div className="mt-2 flex items-center rounded-xl border border-line bg-white">
              <button
                type="button"
                onClick={() => setQuantity((current) => Math.max(current - 1, 1))}
                className="grid h-10 w-10 place-items-center text-navy transition hover:text-brand disabled:opacity-30"
                aria-label="Disminuir cantidad"
                disabled={quantity <= 1}
              >
                <Icon name="minus" size={14} />
              </button>
              <span className="w-8 text-center text-xs font-extrabold text-navy">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((current) =>
                    Math.min(current + 1, Math.max(product.stock, 1)),
                  )
                }
                className="grid h-10 w-10 place-items-center text-navy transition hover:text-brand disabled:opacity-30"
                aria-label="Aumentar cantidad"
                disabled={quantity >= product.stock || soldOut}
              >
                <Icon name="plus" size={14} />
              </button>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[12px] font-extrabold uppercase tracking-[0.14em] text-muted">
              Total
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-navy">
              {formatPrice(product.price * quantity)}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={handleAdd}
            disabled={soldOut}
            className={`btn h-12 flex-1 rounded-xl ${
              added ? "btn-dark bg-brand" : "btn-primary"
            }`}
          >
            {added ? (
              <>
                <Icon name="check" size={16} />
                Agregado al carrito
              </>
            ) : (
              <>
                <Icon name="bag" size={16} />
                Agregar al carrito
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleBuyNow}
            disabled={soldOut}
            className="btn btn-secondary h-12 flex-1 rounded-xl"
          >
            Comprar ahora
            <Icon name="arrow-right" size={15} />
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <div className="flex items-center gap-2.5 rounded-xl border border-line px-3 py-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
            <Icon name="truck" size={15} />
          </span>
          <div>
            <p className="text-[12.5px] font-extrabold text-navy">
              Entrega el próximo día hábil
            </p>
            <p className="mt-0.5 text-[11.5px] text-muted">
              En compras antes de las 15:00
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 rounded-xl border border-line px-3 py-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
            <Icon name="home" size={15} />
          </span>
          <div>
            <p className="text-[12.5px] font-extrabold text-navy">
              Entrega en todo El Salvador
            </p>
            <p className="mt-0.5 text-[11.5px] text-muted">
              Farmacia 100 % en línea
            </p>
          </div>
        </div>
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[12px] font-medium text-muted">
        <Icon name="shield" size={12} className="text-brand" />
        Pago 100% seguro · Devoluciones dentro de 7 días
      </p>
    </div>
  );
}
