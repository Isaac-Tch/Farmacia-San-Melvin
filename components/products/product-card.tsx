"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useCart } from "@/components/cart/cart-provider";
import { Icon } from "@/components/ui/icons";
import { Rating } from "@/components/ui/rating";
import { formatPrice, getDiscount } from "@/lib/format";
import type { Product } from "@/lib/types";

type ProductCardProps = {
  product: Product;
  priority?: boolean;
  compact?: boolean;
};

export function ProductCard({
  product,
  priority = false,
  compact = false,
}: ProductCardProps) {
  const { addItem } = useCart();
  const [favorite, setFavorite] = useState(false);
  const [added, setAdded] = useState(false);
  const discount = getDiscount(product.price, product.oldPrice);
  const lowStock = product.stock > 0 && product.stock <= product.minStock;
  const soldOut = product.stock <= 0;

  useEffect(() => {
    if (!added) return;
    const timeout = window.setTimeout(() => setAdded(false), 1700);
    return () => window.clearTimeout(timeout);
  }, [added]);

  const handleAdd = () => {
    if (soldOut) return;
    addItem(product, 1);
    setAdded(true);
  };

  return (
    <article
      className={`group flex h-full flex-col rounded-[22px] border border-line/90 bg-white p-2.5 transition duration-300 hover:-translate-y-1 hover:border-brand/20 hover:shadow-[0_22px_50px_-26px_rgba(11,47,74,0.35)] sm:p-3.5 ${
        compact ? "sm:p-3" : ""
      }`}
    >
      <div className="relative aspect-[1.03/1] overflow-hidden rounded-[16px] bg-sand">
        <Link
          href={`/productos/${product.slug}`}
          className="absolute inset-0"
          aria-label={`Ver ${product.name}`}
        >
          <Image
            src={product.image}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 28vw, 240px"
            className="object-cover transition duration-700 group-hover:scale-[1.06]"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-navy/15 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
        </Link>

        <div className="absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          {discount > 0 ? (
            <span className="rounded-full bg-coral px-2 py-1 text-[12px] font-extrabold leading-none text-white shadow-sm">
              -{discount}%
            </span>
          ) : product.isNew ? (
            <span className="rounded-full bg-brand px-2 py-1 text-[12px] font-extrabold leading-none text-white shadow-sm">
              Nuevo
            </span>
          ) : product.badge ? (
            <span className="rounded-full bg-white/95 px-2 py-1 text-[12px] font-extrabold leading-none text-navy shadow-sm backdrop-blur">
              {product.badge}
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setFavorite((current) => !current)}
          className={`absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full bg-white/95 shadow-sm backdrop-blur transition hover:scale-105 ${
            favorite ? "text-coral" : "text-navy/55 hover:text-coral"
          }`}
          aria-label={
            favorite
              ? `Quitar ${product.name} de favoritos`
              : `Guardar ${product.name} en favoritos`
          }
          aria-pressed={favorite}
        >
          <Icon name="heart" size={15} filled={favorite} />
        </button>

        {soldOut ? (
          <span className="absolute inset-x-3 bottom-3 rounded-lg bg-navy/80 py-1.5 text-center text-[12px] font-extrabold uppercase tracking-wider text-white backdrop-blur">
            Agotado
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-0.5 pb-0.5 pt-3">
        <div className="flex items-center justify-between gap-2">
          <Link
            href={`/productos?categoria=${product.categorySlug}`}
            className="line-clamp-2 min-h-[1.9rem] text-[10.5px] font-extrabold uppercase leading-[0.95rem] tracking-[0.1em] text-brand transition hover:text-brand-dark"
            title={product.category}
          >
            {product.category}
          </Link>
          {product.reviewCount > 0 ? (
            <Rating value={product.rating} size={9} />
          ) : null}
        </div>

        <Link
          href={`/productos/${product.slug}`}
          className="mt-1.5 line-clamp-2 min-h-[2.45rem] text-[15.5px] font-bold leading-[1.3] text-navy transition hover:text-brand sm:text-[16px]"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-end justify-between gap-2">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wide text-muted">
              Precio
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="text-sm font-extrabold tracking-tight text-navy sm:text-[17.5px]">
                {formatPrice(product.price)}
              </p>
              {product.oldPrice ? (
                <p className="text-[13px] font-medium text-muted line-through">
                  {formatPrice(product.oldPrice)}
                </p>
              ) : null}
            </div>
          </div>
          {lowStock ? (
            <span className="mb-0.5 inline-flex items-center gap-1 rounded-full bg-amber-50 px-1.5 py-1 text-[11px] font-bold leading-none text-amber-700">
              <span className="h-1 w-1 rounded-full bg-amber-500" />
              Últimos
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={soldOut}
          className={`mt-2.5 flex h-9 w-full items-center justify-center gap-1.5 rounded-xl text-[13.5px] font-extrabold transition sm:h-[38px] sm:text-[14px] ${
            added
              ? "bg-mint text-brand-deep"
              : "bg-brand text-white hover:bg-brand-dark"
          } disabled:cursor-not-allowed disabled:bg-line disabled:text-muted`}
        >
          {added ? (
            <>
              <Icon name="check" size={13} />
              Agregado
            </>
          ) : soldOut ? (
            "Agotado"
          ) : (
            <>
              <Icon name="bag" size={13} />
              Agregar
            </>
          )}
        </button>
      </div>
    </article>
  );
}
