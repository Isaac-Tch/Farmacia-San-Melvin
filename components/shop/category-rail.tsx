import Image from "next/image";
import Link from "next/link";

import { Icon } from "@/components/ui/icons";
import type { Category } from "@/lib/types";

export function CategoryRail({ categories }: { categories: Category[] }) {
  return (
    <section className="shell py-11 lg:py-16">
      <div className="flex items-end justify-between gap-5">
        <div>
          <p className="eyebrow">Compra por categoría</p>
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

      <div className="no-scrollbar -mx-4 mt-7 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-6 lg:gap-3">
        {categories.map((category, index) => {
          const isOffer = category.slug === "ofertas";

          return (
            <Link
              key={category.id}
              href={`/productos?categoria=${category.slug}`}
              className={`group relative flex w-[128px] shrink-0 flex-col items-center rounded-[20px] border p-3 text-center transition duration-300 hover:-translate-y-1 sm:w-auto ${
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
              <span
                className={`mt-3 text-[14px] font-extrabold ${
                  isOffer ? "text-coral" : "text-navy"
                }`}
              >
                {category.name}
              </span>
              <span className="mt-1 line-clamp-1 max-w-[130px] text-[12px] leading-4 text-muted">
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
    </section>
  );
}
