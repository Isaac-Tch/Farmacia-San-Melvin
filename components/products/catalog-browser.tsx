"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { ProductCard } from "@/components/products/product-card";
import { Icon } from "@/components/ui/icons";
import { formatPrice } from "@/lib/format";
import type { Category, Product } from "@/lib/types";

type CatalogBrowserProps = {
  products: Product[];
  categories: Category[];
  initialQuery?: string;
  initialCategory?: string;
};

type SortOption = "featured" | "price-asc" | "price-desc" | "rating";

export function CatalogBrowser({
  products,
  categories,
  initialQuery = "",
  initialCategory = "todas",
}: CatalogBrowserProps) {
  const validInitialCategory = categories.some(
    (category) => category.slug === initialCategory,
  )
    ? initialCategory
    : "todas";
  const maxProductPrice = Math.max(
    ...products.map((product) => Math.ceil(product.price)),
    20,
  );

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(
    validInitialCategory,
  );
  const [sort, setSort] = useState<SortOption>("featured");
  const [maxPrice, setMaxPrice] = useState(maxProductPrice);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [onlyDiscounts, setOnlyDiscounts] = useState(
    validInitialCategory === "ofertas",
  );
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    if (!filtersOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFiltersOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [filtersOpen]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const list = products.filter((product) => {
      const categoryMatch =
        selectedCategory === "todas"
          ? true
          : selectedCategory === "ofertas"
            ? Boolean(product.oldPrice)
            : product.categorySlug === selectedCategory;

      const searchMatch =
        !normalizedQuery ||
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.category.toLowerCase().includes(normalizedQuery) ||
        product.description.toLowerCase().includes(normalizedQuery);

      const priceMatch = product.price <= maxPrice;
      const availabilityMatch = !onlyAvailable || product.stock > 0;
      const discountMatch = !onlyDiscounts || Boolean(product.oldPrice);

      return (
        categoryMatch &&
        searchMatch &&
        priceMatch &&
        availabilityMatch &&
        discountMatch
      );
    });

    return [...list].sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "rating") return b.rating - a.rating;
      return Number(Boolean(b.oldPrice)) - Number(Boolean(a.oldPrice));
    });
  }, [
    products,
    query,
    selectedCategory,
    sort,
    maxPrice,
    onlyAvailable,
    onlyDiscounts,
  ]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedCategory !== "todas" ||
    maxPrice < maxProductPrice ||
    onlyAvailable ||
    onlyDiscounts;

  const clearFilters = () => {
    setQuery("");
    setSelectedCategory("todas");
    setSort("featured");
    setMaxPrice(maxProductPrice);
    setOnlyAvailable(false);
    setOnlyDiscounts(false);
  };

  const categoryCount = (slug: string) => {
    if (slug === "ofertas") {
      return products.filter((product) => product.oldPrice).length;
    }
    return products.filter((product) => product.categorySlug === slug).length;
  };

  const filterPanel = (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-[14px] font-extrabold uppercase tracking-[0.14em] text-navy">
            Categorías
          </h2>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="text-[12.5px] font-bold text-brand transition hover:text-brand-dark"
            >
              Limpiar
            </button>
          ) : null}
        </div>
        <div className="mt-3 space-y-1">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("todas");
              setOnlyDiscounts(false);
            }}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[14px] font-bold transition ${
              selectedCategory === "todas"
                ? "bg-brand text-white"
                : "text-navy hover:bg-mist"
            }`}
          >
            Todas las categorías
            <span
              className={`rounded-full px-1.5 py-0.5 text-[12px] ${
                selectedCategory === "todas" ? "bg-white/15" : "bg-mist text-muted"
              }`}
            >
              {products.length}
            </span>
          </button>
          {categories.map((category) => {
            const count = categoryCount(category.slug);
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(category.slug);
                  setOnlyDiscounts(category.slug === "ofertas");
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[14px] font-semibold transition ${
                  selectedCategory === category.slug
                    ? "bg-brand text-white"
                    : "text-navy hover:bg-mist"
                }`}
              >
                <span className="flex min-w-0 items-start gap-2 text-left leading-4">
                  <span
                    className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                      selectedCategory === category.slug
                        ? "bg-mint"
                        : category.slug === "ofertas"
                          ? "bg-coral"
                          : "bg-brand/35"
                    }`}
                  />
                  <span className="min-w-0">{category.name}</span>
                </span>
                <span
                  className={`shrink-0 pl-2 text-[12px] ${
                    selectedCategory === category.slug
                      ? "text-white/65"
                      : "text-muted"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-line pt-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[14px] font-extrabold uppercase tracking-[0.14em] text-navy">
            Precio máximo
          </h2>
          <span className="rounded-md bg-brand-soft px-2 py-1 text-[13px] font-extrabold text-brand">
            {formatPrice(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={5}
          max={maxProductPrice}
          step={1}
          value={maxPrice}
          onChange={(event) => setMaxPrice(Number(event.target.value))}
          className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line accent-brand"
          aria-label="Filtrar por precio máximo"
        />
        <div className="mt-2 flex justify-between text-[12px] text-muted">
          <span>$5</span>
          <span>{formatPrice(maxProductPrice)}</span>
        </div>
      </div>

      <div className="border-t border-line pt-5">
        <h2 className="text-[14px] font-extrabold uppercase tracking-[0.14em] text-navy">
          Filtrar por
        </h2>
        <div className="mt-3 space-y-2.5">
          <label className="flex cursor-pointer items-center gap-2.5 text-[14px] font-semibold text-navy">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(event) => setOnlyAvailable(event.target.checked)}
              className="h-4 w-4 rounded border-line accent-brand"
            />
            Solo productos disponibles
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 text-[14px] font-semibold text-navy">
            <input
              type="checkbox"
              checked={onlyDiscounts}
              onChange={(event) => setOnlyDiscounts(event.target.checked)}
              className="h-4 w-4 rounded border-line accent-brand"
            />
            Solo con descuento
          </label>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl bg-navy p-4 text-white">
        <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-brand/50 blur-xl" />
        <div className="relative">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-mint-deep">
            <Icon name="stethoscope" size={17} />
          </span>
          <p className="mt-3 text-[14px] font-extrabold">
            ¿No sabes qué elegir?
          </p>
          <p className="mt-1 text-[12.5px] leading-4 text-white/55">
            Nuestro equipo farmacéutico puede orientarte sin costo.
          </p>
          <Link
            href="/contacto"
            className="mt-3 flex items-center gap-1 text-[12.5px] font-extrabold text-mint-deep transition hover:text-white"
          >
            Solicitar asesoría
            <Icon name="arrow-right" size={11} />
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="bg-[#f0f6f2]">
        <div className="shell py-9 lg:py-12">
          <nav className="flex items-center gap-1.5 text-[13px] font-semibold text-muted">
            <Link href="/" className="transition hover:text-brand">
              Inicio
            </Link>
            <Icon name="chevron-right" size={10} />
            <span className="text-navy">Catálogo</span>
          </nav>
          <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow">Tu farmacia en línea</p>
              <h1 className="mt-3 font-display text-[clamp(2.2rem,4.2vw,3.6rem)] font-semibold leading-[0.97] tracking-[-0.05em] text-navy">
                Todo para sentirte bien.
              </h1>
              <p className="mt-3 max-w-xl text-[15px] leading-5 text-muted">
                Medicamentos, vitaminas y cuidado personal seleccionados con
                criterio farmacéutico. Encuentra lo que necesitas y recíbelo
                donde estés.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="flex items-center gap-2 rounded-full border border-white bg-white/70 px-3.5 py-2 text-[12.5px] font-bold text-navy shadow-sm">
                <Icon name="truck" size={13} className="text-brand" />
                Envío gratis desde $50
              </span>
              <span className="flex items-center gap-2 rounded-full border border-white bg-white/70 px-3.5 py-2 text-[12.5px] font-bold text-navy shadow-sm">
                <Icon name="shield" size={13} className="text-brand" />
                Compra protegida
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="shell grid gap-8 py-8 lg:grid-cols-[245px_1fr] lg:py-10">
        <aside className="hidden lg:block">
          <div className="sticky top-5 rounded-2xl border border-line bg-white p-5">
            {filterPanel}
          </div>
        </aside>

        <section>
          <div className="flex flex-wrap items-center gap-2.5 border-b border-line pb-4">
            <div className="relative min-w-0 flex-1">
              <Icon
                name="search"
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar dentro del catálogo..."
                className="h-11 w-full rounded-xl border border-line bg-white pl-9 pr-3 text-[14px] font-medium text-navy outline-none transition placeholder:text-muted/70 focus:border-brand/40 focus:ring-4 focus:ring-brand/5"
                aria-label="Buscar en el catálogo"
              />
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="flex h-11 items-center gap-2 rounded-xl border border-line bg-white px-3.5 text-[13.5px] font-bold text-navy transition hover:border-brand lg:hidden"
            >
              <Icon name="filter" size={14} />
              Filtros
              {hasActiveFilters ? (
                <span className="grid h-4 w-4 place-items-center rounded-full bg-brand text-[11px] text-white">
                  !
                </span>
              ) : null}
            </button>

            <label className="relative">
              <span className="sr-only">Ordenar productos</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
                className="h-11 appearance-none rounded-xl border border-line bg-white pl-3.5 pr-9 text-[13.5px] font-bold text-navy outline-none transition focus:border-brand/40"
              >
                <option value="featured">Recomendados</option>
                <option value="price-asc">Menor precio</option>
                <option value="price-desc">Mayor precio</option>
                <option value="rating">Mejor valorados</option>
              </select>
              <Icon
                name="chevron-down"
                size={13}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
              />
            </label>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[13.5px] text-muted">
              Mostrando{" "}
              <span className="font-extrabold text-navy">{filtered.length}</span>{" "}
              de {products.length} productos
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="flex items-center gap-1.5 rounded-full bg-mist px-2.5 py-1.5 text-[12px] font-bold text-navy transition hover:bg-coral-soft hover:text-coral"
                >
                  Limpiar filtros
                  <Icon name="close" size={10} />
                </button>
              ) : null}
              {selectedCategory !== "todas" ? (
                <span className="rounded-full bg-brand-soft px-2.5 py-1.5 text-[12px] font-bold text-brand">
                  {categories.find((category) => category.slug === selectedCategory)
                    ?.name ?? selectedCategory}
                </span>
              ) : null}
              {onlyDiscounts ? (
                <span className="rounded-full bg-coral-soft px-2.5 py-1.5 text-[12px] font-bold text-coral">
                  Con descuento
                </span>
              ) : null}
              {query ? (
                <span className="max-w-[180px] truncate rounded-full bg-mist px-2.5 py-1.5 text-[12px] font-bold text-navy">
                  “{query}”
                </span>
              ) : null}
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
              {filtered.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  priority={index < 4}
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-line bg-cream/50 px-6 py-16 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-brand-soft text-brand">
                <Icon name="search" size={26} />
              </span>
              <h2 className="mt-4 font-display text-2xl font-semibold text-navy">
                No encontramos coincidencias
              </h2>
              <p className="mt-2 max-w-sm text-[14.5px] leading-5 text-muted">
                Prueba con otra búsqueda o elimina algunos filtros para ver más
                productos.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="btn btn-primary mt-5"
              >
                Limpiar filtros
                <Icon name="arrow-right" size={14} />
              </button>
            </div>
          )}
        </section>
      </div>

      {filtersOpen ? (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <button
            type="button"
            onClick={() => setFiltersOpen(false)}
            className="absolute inset-0 bg-navy/45 backdrop-blur-[2px]"
            aria-label="Cerrar filtros"
          />
          <aside
            className="animate-drawer absolute right-0 top-0 h-full w-[88%] max-w-sm overflow-y-auto bg-white p-5 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="Filtros de catálogo"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-navy">
                Filtrar
              </h2>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-full border border-line text-navy"
                aria-label="Cerrar filtros"
              >
                <Icon name="close" size={16} />
              </button>
            </div>
            {filterPanel}
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="btn btn-primary sticky bottom-3 mt-6 w-full"
            >
              Ver {filtered.length} productos
            </button>
          </aside>
        </div>
      ) : null}
    </>
  );
}
