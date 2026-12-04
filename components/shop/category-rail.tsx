"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { Icon } from "@/components/ui/icons";
import type { Category } from "@/lib/types";

type CategoryRailProps = {
  categories: Category[];
  popular: Category[];
};

export function CategoryRail({ categories, popular }: CategoryRailProps) {
  const [expanded, setExpanded] = useState(false);
  const popularIds = new Set(popular.map((category) => category.id));
  const ordered = [
    ...popular,
    ...categories.filter((category) => !popularIds.has(category.id)),
  ];
  const visible = expanded ? ordered : popular;
  const canExpand = categories.length > popular.length;

  return (
    <section className="shell py-11 lg:py-16">
      <div className="flex items-end justify-between gap-5">
        <div>
          <p className="eyebrow">
            {expanded ? "Todas las categorías" : "Categorías más populares"}
          </p>
          <h2 className="section-heading mt-2.5">
            Encuentra lo que necesitas
          </h2>
        </div>
        <Link
          href="/productos"
          className="group hidden items-center gap-2 text-[14px] font-extrabold text-navy transition hover:text-brand sm:flex"
        >
          Ver todo el catálogo
          <span className="grid h-7 w-7 place-items-center rounded-full border border-line transition group-hover:border-brand group-hover:bg-brand-soft">
            <Icon name="arrow-right" size={13} />
          </span>
        </Link>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6 lg:gap-3">
        {visible.map((category, index) => {
          const isOffer = category.slug === "ofertas";

          return (
            <Link
              key={category.id}
              href={`/productos?categoria=${category.slug}`}
              className={`group relative flex flex-col items-center rounded-[20px] border p-3 text-center transition duration-300 hover:-translate-y-1 ${
                isOffer
                  ? "border-coral/20 bg-coral-soft/70 hover:border-coral/40"
                  : "border-line/70 bg-cream/60 hover:border-brand/20 hover:bg-white hover:shadow-[0_18px_35px_-24px_rgba(11,47,74,.35)]"
              }`}
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <span
                className={`relative h-[74px] w-[74px] overflow-hidden rounded-full border-4 shadow-sm transition duration-500 group-hover:scale-105 ${
                  isOffer ? "border-white/80" : "border-white"
                }`}
              >
                <Image
                  src={category.image}
                  alt=""
                  fill
                  sizes="74px"
                  className="object-cover"
                />
                <span
                  className={`absolute inset-0 ${
                    isOffer
                      ? "bg-coral/10"
                      : "bg-gradient-to-t from-navy/15 to-transparent"
                  }`}
                />
              </span>
              <span className="mt-3 line-clamp-2 text-[13.5px] font-extrabold leading-[1.1rem] text-navy">
                {category.name}
              </span>
              <span className="mt-1 line-clamp-2 min-h-8 max-w-[150px] text-[11.5px] leading-4 text-muted">
                {category.description}
              </span>
              <span
                className={`mt-2 grid h-5 w-5 place-items-center rounded-full transition group-hover:translate-x-0.5 ${
                  isOffer
                    ? "bg-coral text-white"
                    : "bg-white text-brand shadow-sm"
                }`}
              >
                <Icon name="arrow-right" size={10} />
              </span>
            </Link>
          );
        })}
      </div>

      {canExpand ? (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-[13px] font-extrabold text-navy shadow-[0_10px_25px_-20px_rgba(11,47,74,.6)] transition hover:-translate-y-0.5 hover:border-brand/30 hover:text-brand"
          >
            {expanded
              ? "Ver solo las más populares"
              : `Ver las ${categories.length} categorías`}
            <Icon
              name="chevron-down"
              size={13}
              className={`transition ${expanded ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      ) : null}
    </section>
  );
}
