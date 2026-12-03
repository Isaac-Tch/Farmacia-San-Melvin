"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { Logo } from "@/components/brand/logo";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { useCart } from "@/components/cart/cart-provider";
import { Icon } from "@/components/ui/icons";
import { formatPrice } from "@/lib/format";
import type { Category, Product } from "@/lib/types";

type SiteHeaderProps = {
  categories: Category[];
};

type SearchProduct = Pick<
  Product,
  "id" | "slug" | "name" | "image" | "price" | "category"
>;

const popularSearches = ["Vitamina C", "Paracetamol", "Ibuprofeno", "Ceramidas"];

function SearchBox({
  className = "",
  onNavigate,
}: {
  className?: string;
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState("");
  const [debounced, setDebounced] = useState("");
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<SearchProduct[]>([]);
  const [resultTerm, setResultTerm] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebounced(value.trim()), 240);
    return () => window.clearTimeout(timeout);
  }, [value]);

  useEffect(() => {
    const handleClick = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleClick);
    return () => document.removeEventListener("pointerdown", handleClick);
  }, []);

  useEffect(() => {
    if (debounced.length < 2) return;

    const controller = new AbortController();

    fetch(`/api/productos?q=${encodeURIComponent(debounced)}&limit=5`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("No se pudo buscar.");
        return response.json() as Promise<{ products: SearchProduct[] }>;
      })
      .then((data) => {
        setResults(data.products ?? []);
        setResultTerm(debounced);
      })
      .catch((error: Error) => {
        if (error.name !== "AbortError") {
          setResults([]);
          setResultTerm(debounced);
        }
      });

    return () => controller.abort();
  }, [debounced]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const term = value.trim();
    setOpen(false);
    onNavigate?.();
    router.push(term ? `/productos?q=${encodeURIComponent(term)}` : "/productos");
  };

  const goToSearch = (term: string) => {
    setValue(term);
    setOpen(false);
    onNavigate?.();
    router.push(`/productos?q=${encodeURIComponent(term)}`);
  };

  const term = value.trim();
  const loading = term.length >= 2 && resultTerm !== term;
  const visibleResults = resultTerm === term ? results : [];
  const showPanel = open && (term.length > 0 || visibleResults.length > 0);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form
        onSubmit={submit}
        className="group flex h-11 items-center rounded-full border border-transparent bg-mist px-4 transition focus-within:border-brand/30 focus-within:bg-white focus-within:shadow-[0_10px_30px_-18px_rgba(11,47,74,0.35)]"
        role="search"
      >
        <Icon
          name="search"
          size={18}
          className="mr-2.5 shrink-0 text-muted transition group-focus-within:text-brand"
        />
        <input
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Busca medicamentos, vitaminas o cuidado de la piel..."
          aria-label="Buscar productos"
          autoComplete="off"
          className="h-full min-w-0 flex-1 bg-transparent text-[16px] font-medium text-ink outline-none placeholder:text-[#93a1a4]"
        />
        {value ? (
          <button
            type="button"
            onClick={() => {
              setValue("");
              setResults([]);
              setResultTerm("");
            }}
            className="grid h-6 w-6 place-items-center rounded-full text-muted transition hover:bg-sand hover:text-navy"
            aria-label="Limpiar búsqueda"
          >
            <Icon name="close" size={13} />
          </button>
        ) : null}
        <button
          type="submit"
          className="ml-2 hidden h-8 items-center rounded-full bg-navy px-3.5 text-[14px] font-bold text-white transition hover:bg-brand sm:flex"
        >
          Buscar
        </button>
      </form>

      {showPanel ? (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-line bg-white p-2 shadow-[0_24px_60px_-24px_rgba(11,47,74,0.35)]">
          {value.trim().length < 2 ? (
            <div className="p-2">
              <p className="px-2 pb-2 text-[13px] font-extrabold uppercase tracking-[0.16em] text-muted">
                Búsquedas populares
              </p>
              <div className="flex flex-wrap gap-1.5">
                {popularSearches.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => goToSearch(item)}
                    className="rounded-full border border-line px-3 py-1.5 text-[14px] font-semibold text-navy transition hover:border-brand hover:bg-brand-soft"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ) : loading ? (
            <div className="space-y-1 p-1">
              {[0, 1, 2].map((item) => (
                <div key={item} className="flex items-center gap-3 p-2">
                  <div className="skeleton h-11 w-11 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-3 w-3/4 rounded-full" />
                    <div className="skeleton h-2.5 w-1/3 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : visibleResults.length > 0 ? (
            <>
              <p className="px-3 pb-1.5 pt-2 text-[13px] font-extrabold uppercase tracking-[0.16em] text-muted">
                Productos
              </p>
              {visibleResults.map((product) => (
                <Link
                  key={product.id}
                  href={`/productos/${product.slug}`}
                  onClick={() => {
                    setOpen(false);
                    onNavigate?.();
                  }}
                  className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-mist"
                >
                  <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-sand">
                    <Image
                      src={product.image}
                      alt=""
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-bold text-navy">
                      {product.name}
                    </span>
                    <span className="mt-0.5 block text-[13px] text-muted">
                      {product.category}
                    </span>
                  </span>
                  <span className="text-xs font-extrabold text-brand">
                    {formatPrice(product.price)}
                  </span>
                </Link>
              ))}
              <button
                type="button"
                onClick={() => goToSearch(value)}
                className="mt-1 flex w-full items-center justify-between rounded-xl bg-mist px-3 py-2.5 text-left text-[14px] font-bold text-navy transition hover:bg-brand-soft hover:text-brand"
              >
                Ver todos los resultados
                <Icon name="arrow-right" size={14} />
              </button>
            </>
          ) : (
            <div className="p-5 text-center">
              <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-mist text-muted">
                <Icon name="search" size={17} />
              </span>
              <p className="mt-2 text-xs font-bold text-navy">
                No encontramos “{value}”
              </p>
              <p className="mt-1 text-[14px] text-muted">
                Prueba con otra palabra o explora el catálogo.
              </p>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

export function SiteHeader({ categories }: SiteHeaderProps) {
  const pathname = usePathname();
  const { itemCount, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [mobileOpen]);

  const navCategories = categories.slice(0, 5);

  return (
    <>
      <header className="relative z-40 bg-white">
        <div className="hidden bg-navy text-white md:block">
          <div className="shell flex h-9 items-center justify-between text-[13.5px] font-medium text-white/70">
            <div className="flex items-center gap-5">
              <span className="flex items-center gap-1.5">
                <Icon name="truck" size={13} className="text-mint-deep" />
                Envío gratis en compras desde $50
              </span>
              <span className="h-3 w-px bg-white/15" />
              <span className="flex items-center gap-1.5">
                <Icon name="clock" size={13} className="text-mint-deep" />
                Farmacia 100% en línea · Atención 24/7
              </span>
            </div>
            <div className="flex items-center gap-5">
              <a
                href="tel:+50322501100"
                className="flex items-center gap-1.5 transition hover:text-white"
              >
                <Icon name="phone" size={12} />
                +503 2250-1100
              </a>
              <span className="h-3 w-px bg-white/15" />
              <Link
                href="/contacto"
                className="flex items-center gap-1.5 transition hover:text-white"
              >
                <Icon name="shield" size={13} />
                Soporte farmacéutico
              </Link>
            </div>
          </div>
        </div>

        <div className="shell flex flex-wrap items-center gap-x-4 gap-y-3 py-3.5 lg:gap-x-7 lg:py-4">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line text-navy transition hover:bg-mist lg:hidden"
            aria-label="Abrir menú"
          >
            <Icon name="menu" size={19} />
          </button>

          <Logo className="mr-1 shrink-0" compact />

          <SearchBox className="hidden w-full max-w-[570px] flex-1 md:block" />

          <div className="ml-auto flex items-center gap-1 sm:gap-2 lg:gap-3">
            <Link
              href="/cuenta"
              className="flex items-center gap-2 rounded-xl px-1.5 py-2 text-[14px] font-bold text-navy transition hover:bg-mist sm:px-3"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-mist">
                <Icon name="user" size={16} />
              </span>
              <span className="hidden sm:block">Mi cuenta</span>
            </Link>
            <button
              type="button"
              onClick={openCart}
              className="group relative flex items-center gap-2 rounded-xl px-1.5 py-2 text-[14px] font-bold text-navy transition hover:bg-brand-soft sm:px-3"
              aria-label={`Abrir carrito, ${itemCount} ${
                itemCount === 1 ? "producto" : "productos"
              }`}
            >
              <span className="relative grid h-8 w-8 place-items-center rounded-full bg-brand text-white shadow-[0_6px_16px_-6px_rgba(15,118,110,.7)] transition group-hover:bg-brand-dark">
                <Icon name="bag" size={16} />
                {itemCount > 0 ? (
                  <span className="absolute -right-1.5 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-coral px-1 text-[12px] font-extrabold leading-none text-white ring-2 ring-white">
                    {itemCount > 99 ? "99+" : itemCount}
                  </span>
                ) : null}
              </span>
              <span className="hidden sm:block">Carrito</span>
            </button>
          </div>

          <SearchBox className="w-full md:hidden" />
        </div>

        <div className="hidden border-t border-line/80 lg:block">
          <div className="shell flex h-12 items-center gap-5 xl:gap-7">
            <Link
              href="/productos"
              className={`flex h-full items-center gap-1.5 border-b-2 text-[14.5px] font-bold transition ${
                pathname === "/productos"
                  ? "border-brand text-brand"
                  : "border-transparent text-navy hover:text-brand"
              }`}
            >
              <Icon name="grid" size={14} />
              Todo el catálogo
            </Link>
            {navCategories.map((category) => (
              <Link
                key={category.id}
                href={`/productos?categoria=${category.slug}`}
                className="flex h-full items-center gap-1.5 border-b-2 border-transparent text-[14.5px] font-bold text-navy transition hover:border-brand/30 hover:text-brand"
              >
                {category.name}
              </Link>
            ))}
            <Link
              href="/productos?categoria=ofertas"
              className="flex h-full items-center gap-1.5 border-b-2 border-transparent text-[14.5px] font-extrabold text-coral transition hover:border-coral"
            >
              <Icon name="tag" size={14} />
              Ofertas
            </Link>
            <Link
              href="/contacto"
              className="ml-auto flex items-center gap-2 pl-4 text-[14px] font-bold text-brand transition hover:text-brand-dark"
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-soft">
                <Icon name="stethoscope" size={14} />
              </span>
              Asesoría farmacéutica
            </Link>
          </div>
        </div>
      </header>

      <CartDrawer />

      {mobileOpen ? (
        <div className="fixed inset-0 z-[85] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-navy/45 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
            aria-label="Cerrar menú"
          />
          <aside
            className="absolute left-0 top-0 flex h-full w-[86%] max-w-sm flex-col overflow-y-auto bg-white p-5 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="Menú principal"
          >
            <div className="flex items-center justify-between">
              <Logo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-full border border-line text-navy"
                aria-label="Cerrar menú"
              >
                <Icon name="close" size={17} />
              </button>
            </div>

            <div className="mt-5 rounded-2xl bg-mist p-4">
              <p className="text-[13px] font-extrabold uppercase tracking-[0.18em] text-brand">
                Atención personalizada
              </p>
              <p className="mt-1.5 text-sm font-bold text-navy">
                ¿Necesitas ayuda con tu compra?
              </p>
              <a
                href="tel:+50322501100"
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-brand"
              >
                <Icon name="phone" size={13} />
                +503 2250-1100
              </a>
            </div>

            <nav className="mt-6">
              <p className="mb-2 px-1 text-[13px] font-extrabold uppercase tracking-[0.18em] text-muted">
                Tienda
              </p>
              <Link
                href="/productos"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-navy transition hover:bg-mist"
              >
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-soft text-brand">
                  <Icon name="grid" size={15} />
                </span>
                Todo el catálogo
              </Link>
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/productos?categoria=${category.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-navy transition hover:bg-mist"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-mist text-muted">
                    <Icon
                      name={
                        category.slug === "ofertas"
                          ? "tag"
                          : category.slug === "medicamentos"
                            ? "pill"
                            : category.slug === "dermocosmetica"
                              ? "sparkles"
                              : "leaf"
                      }
                      size={15}
                    />
                  </span>
                  {category.name}
                </Link>
              ))}
            </nav>

            <div className="mt-4 border-t border-line pt-4">
              <Link
                href="/cuenta"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-navy transition hover:bg-mist"
              >
                <Icon name="user" size={17} />
                Mi cuenta
              </Link>
              <Link
                href="/contacto"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-navy transition hover:bg-mist"
              >
                <Icon name="stethoscope" size={17} />
                Asesoría farmacéutica y soporte
              </Link>
            </div>

            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="btn btn-primary mt-auto w-full"
            >
              Iniciar sesión
              <Icon name="arrow-right" size={16} />
            </Link>
            <p className="mt-3 text-center text-[13px] text-muted">
              Farmacia San Melvin · Tu farmacia en línea de confianza.
            </p>
          </aside>
        </div>
      ) : null}
    </>
  );
}
