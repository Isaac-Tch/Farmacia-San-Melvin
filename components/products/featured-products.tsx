"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { ProductCard } from "@/components/products/product-card";
import { Icon } from "@/components/ui/icons";
import type { Product } from "@/lib/types";

type FeaturedProductsProps = {
  products: Product[];
};

const tabs = [
  { id: "populares", label: "Los más vendidos" },
  { id: "ofertas", label: "Ofertas" },
  { id: "nuevos", label: "Recién llegados" },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function FeaturedProducts({ products }: FeaturedProductsProps) {
  const [activeTab, setActiveTab] = useState<TabId>("populares");
  const railRef = useRef<HTMLDivElement>(null);

  const offerProducts = products.filter((product) => product.oldPrice);
  const newProducts = products.filter(
    (product) => product.isNew || product.id > products.length - 5,
  );

  const visibleProducts =
    activeTab === "ofertas" && offerProducts.length > 0
      ? offerProducts
      : activeTab === "nuevos" && newProducts.length > 0
        ? newProducts
        : products;

  const scroll = (direction: 1 | -1) => {
    railRef.current?.scrollBy({
      left: direction * (railRef.current.clientWidth * 0.78),
      behavior: "smooth",
    });
  };

  return (
    <section className="shell pt-2 pb-12 lg:pb-16">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Seleccionados para ti</p>
          <h2 className="section-heading mt-2.5">
            Los favoritos de tu farmacia
          </h2>
          <p className="mt-2 max-w-lg text-[15px] leading-5 text-muted">
            Productos confiables, elegidos por nuestro equipo farmacéutico para
            acompañar tu bienestar.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/productos"
            className="group flex items-center gap-2 text-[14px] font-extrabold text-navy transition hover:text-brand"
          >
            Ver todos
            <span className="grid h-8 w-8 place-items-center rounded-full border border-line transition group-hover:border-brand group-hover:bg-brand-soft">
              <Icon name="arrow-right" size={13} />
            </span>
          </Link>
          <div className="hidden items-center gap-1.5 sm:flex">
            <button
              type="button"
              onClick={() => scroll(-1)}
              className="grid h-8 w-8 place-items-center rounded-full border border-line bg-white text-navy transition hover:border-brand hover:bg-brand-soft hover:text-brand"
              aria-label="Ver productos anteriores"
            >
              <Icon name="chevron-left" size={15} />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              className="grid h-8 w-8 place-items-center rounded-full border border-line bg-white text-navy transition hover:border-brand hover:bg-brand-soft hover:text-brand"
              aria-label="Ver más productos"
            >
              <Icon name="chevron-right" size={15} />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const disabled =
            (tab.id === "ofertas" && offerProducts.length === 0) ||
            (tab.id === "nuevos" && newProducts.length === 0);

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              disabled={disabled}
              aria-pressed={activeTab === tab.id}
              className={`rounded-full px-4 py-2 text-[13.5px] font-extrabold transition ${
                activeTab === tab.id
                  ? "bg-navy text-white shadow-[0_8px_18px_-10px_rgba(11,47,74,.5)]"
                  : "border border-line bg-white text-navy hover:border-brand/30 hover:bg-mist"
              } disabled:cursor-not-allowed disabled:opacity-40`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        ref={railRef}
        className="no-scrollbar -mx-4 mt-5 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0"
      >
        {visibleProducts.slice(0, 8).map((product, index) => (
          <div
            key={product.id}
            className="w-[214px] shrink-0 snap-start sm:w-[236px] lg:w-[calc((100%-3.2rem)/4)]"
          >
            <ProductCard product={product} priority={index === 0} />
          </div>
        ))}
      </div>

      <div className="mt-3 flex justify-center sm:hidden">
        <span className="flex items-center gap-1.5 text-[12px] font-semibold text-muted">
          Desliza para descubrir más
          <Icon name="arrow-right" size={11} />
        </span>
      </div>
    </section>
  );
}
