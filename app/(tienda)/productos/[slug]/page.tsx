import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProductCard } from "@/components/products/product-card";
import { ProductPurchase } from "@/components/products/product-purchase";
import { ReviewForm } from "@/components/products/review-form";
import { Icon } from "@/components/ui/icons";
import { Rating } from "@/components/ui/rating";
import { getSession } from "@/lib/auth";
import { getProductBySlug, getProductReviews } from "@/lib/catalog";
import { formatDate, formatPrice, getDiscount } from "@/lib/format";

export const revalidate = 60;

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProductBySlug(slug);

  if (!data) {
    return { title: "Producto no encontrado" };
  }

  return {
    title: data.product.name,
    description: data.product.description,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const data = await getProductBySlug(slug);

  if (!data) notFound();

  const { product, related } = data;
  const discount = getDiscount(product.price, product.oldPrice);
  const [session, reviews] = await Promise.all([
    getSession(),
    getProductReviews(product.id),
  ]);

  return (
    <>
      <div className="border-b border-line bg-[#f6f9f7]">
        <div className="shell flex flex-wrap items-center justify-between gap-2 py-3.5">
          <nav className="flex items-center gap-1.5 text-[12.5px] font-semibold text-muted">
            <Link href="/" className="transition hover:text-brand">
              Inicio
            </Link>
            <Icon name="chevron-right" size={10} />
            <Link href="/productos" className="transition hover:text-brand">
              Catálogo
            </Link>
            <Icon name="chevron-right" size={10} />
            <Link
              href={`/productos?categoria=${product.categorySlug}`}
              className="transition hover:text-brand"
            >
              {product.category}
            </Link>
            <Icon name="chevron-right" size={10} />
            <span className="max-w-[180px] truncate text-navy sm:max-w-none">
              {product.name}
            </span>
          </nav>
          <span className="hidden items-center gap-1.5 text-[12px] font-bold text-brand sm:flex">
            <Icon name="shield" size={12} />
            Producto verificado por San Melvin
          </span>
        </div>
      </div>

      <section className="shell py-8 lg:py-11">
        <div className="grid gap-9 lg:grid-cols-[.94fr_1.06fr] lg:gap-14">
          <div>
            <div className="group relative overflow-hidden rounded-[30px] border border-line bg-sand">
              <div className="relative aspect-[4/4.05]">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 540px"
                  className="object-cover transition duration-700 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/15 via-transparent to-transparent" />
              </div>

              <div className="absolute left-4 top-4 flex flex-col gap-2">
                {discount > 0 ? (
                  <span className="rounded-full bg-coral px-3 py-1.5 text-[13px] font-extrabold text-white shadow">
                    -{discount}% de descuento
                  </span>
                ) : null}
                {product.isNew ? (
                  <span className="rounded-full bg-white/90 px-3 py-1.5 text-[13px] font-extrabold text-navy backdrop-blur">
                    Recién llegado
                  </span>
                ) : null}
              </div>

              <span className="absolute bottom-4 left-4 rounded-full border border-white/40 bg-white/75 px-3 py-1.5 text-[11.5px] font-bold text-navy backdrop-blur">
                Imagen referencial del producto
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                { icon: "award" as const, label: "Calidad garantizada" },
                { icon: "shield" as const, label: "Pago seguro" },
                { icon: "truck" as const, label: "Envío protegido" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col items-center gap-1.5 rounded-xl border border-line px-2 py-3 text-center"
                >
                  <Icon name={item.icon} size={17} className="text-brand" />
                  <span className="text-[11.5px] font-bold leading-4 text-navy">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 hidden rounded-2xl border border-brand/15 bg-brand-soft/60 p-4 lg:block">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-brand">
                  <Icon name="stethoscope" size={18} />
                </span>
                <div>
                  <p className="text-[13px] font-extrabold text-navy">
                    ¿Tienes dudas sobre este producto?
                  </p>
                  <p className="mt-1 text-[12.5px] leading-4 text-muted">
                    Conversa con un farmacéutico antes de comprar. La asesoría
                    es gratuita y personalizada.
                  </p>
                  <Link
                    href="/contacto"
                    className="mt-2 inline-flex items-center gap-1 text-[12px] font-extrabold text-brand transition hover:text-brand-dark"
                  >
                    Consultar ahora
                    <Icon name="arrow-right" size={10} />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <Link
                href={`/productos?categoria=${product.categorySlug}`}
                className="rounded-full bg-brand-soft px-2.5 py-1.5 text-[11.5px] font-extrabold uppercase tracking-[0.13em] text-brand"
              >
                {product.category}
              </Link>
              {product.badge ? (
                <span className="rounded-full bg-sand px-2.5 py-1.5 text-[11.5px] font-bold text-navy/60">
                  {product.badge}
                </span>
              ) : null}
            </div>

            <h1 className="mt-4 font-display text-[clamp(2.1rem,3.8vw,3.35rem)] font-semibold leading-[0.98] tracking-[-0.05em] text-navy">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              {product.reviewCount > 0 ? (
                <Rating
                  value={product.rating}
                  count={product.reviewCount}
                  size={12}
                />
              ) : (
                <a
                  href="#resenas"
                  className="inline-flex items-center gap-1.5 rounded-full bg-mist px-2.5 py-1.5 text-[12px] font-semibold text-muted transition hover:text-brand"
                >
                  <Icon name="star" size={11} className="text-gold" />
                  Sin reseñas todavía · Sé el primero en opinar
                </a>
              )}
              <span className="h-3 w-px bg-line" />
              <span className="text-[13px] font-semibold text-muted">
                {product.size ?? "Presentación seleccionada"}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap items-end gap-3">
              <p className="font-display text-[2.3rem] font-semibold leading-none text-navy">
                {formatPrice(product.price)}
              </p>
              {product.oldPrice ? (
                <>
                  <p className="pb-1 text-sm font-semibold text-muted line-through">
                    {formatPrice(product.oldPrice)}
                  </p>
                  <span className="mb-1 rounded-md bg-coral-soft px-2 py-1 text-[12px] font-extrabold text-coral">
                    Ahorra {formatPrice(product.oldPrice - product.price)}
                  </span>
                </>
              ) : null}
            </div>
            <p className="mt-1 text-[12.5px] text-muted">
              Precio con IVA incluido · Compra 100 % en línea y recibe en tu
              domicilio.
            </p>

            <p className="mt-5 max-w-xl text-[15px] leading-6 text-navy/65">
              {product.description}
            </p>

            <div className="mt-6">
              <ProductPurchase product={product} />
            </div>

            <div className="mt-6 divide-y divide-line border-y border-line">
              {[
                {
                  title: "Descripción del producto",
                  content: product.description,
                  open: true,
                },
                {
                  title: "Ingredientes y composición",
                  content:
                    product.ingredients ??
                    "Consulta la información completa de ingredientes en el empaque del producto.",
                },
                {
                  title: "Modo de uso y precauciones",
                  content:
                    product.usage ??
                    "Lee siempre las indicaciones del fabricante. Si tienes alguna condición de salud o tomas medicamentos, consulta con un profesional.",
                },
              ].map((item) => (
                <details
                  key={item.title}
                  open={item.open}
                  className="group py-1"
                >
                  <summary className="flex cursor-pointer items-center justify-between py-4 text-[14px] font-extrabold text-navy">
                    {item.title}
                    <Icon
                      name="chevron-down"
                      size={15}
                      className="text-muted transition group-open:rotate-180"
                    />
                  </summary>
                  <p className="pb-4 text-[14px] leading-6 text-muted">
                    {item.content}
                  </p>
                </details>
              ))}
            </div>

            <p className="mt-4 text-[11.5px] leading-4 text-muted/80">
              Este producto no sustituye una consulta médica. Ante cualquier
              duda o reacción adversa, suspende su uso y contacta a un
              profesional de la salud.
            </p>
          </div>
        </div>
      </section>

      <section
        id="resenas"
        className="border-y border-line/70 bg-cream/60 py-10"
      >
        <div className="shell">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="eyebrow">Opiniones de clientes registrados</p>
              <h2 className="section-heading mt-2.5">
                Lo que dicen de este producto
              </h2>
              <p className="mt-2 max-w-md text-[13.5px] leading-5 text-muted">
                Publicamos únicamente comentarios de personas con una cuenta
                real en Farmacia San Melvin.
              </p>
            </div>
            {reviews.length > 0 ? (
              <div className="flex items-center gap-4 rounded-2xl border border-line bg-white px-5 py-4">
                <span className="font-display text-4xl font-semibold text-navy">
                  {product.rating.toFixed(1)}
                </span>
                <div>
                  <Rating value={product.rating} size={12} />
                  <p className="mt-1 text-[12px] text-muted">
                    Basado en {reviews.length}{" "}
                    {reviews.length === 1 ? "opinión" : "opiniones"}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-2xl border border-dashed border-line bg-white/70 px-5 py-4">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-mist text-muted">
                  <Icon name="star" size={17} />
                </span>
                <div>
                  <p className="text-[13px] font-extrabold text-navy">
                    Sin opiniones todavía
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-muted">
                    Este producto aún no tiene reseñas.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 grid items-start gap-4 lg:grid-cols-[1.55fr_1fr]">
            <div className="grid gap-3 md:grid-cols-2">
              {reviews.length > 0 ? (
                reviews.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-2xl border border-line bg-white p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <Rating value={review.rating} size={10} />
                      <span className="text-[11.5px] text-muted">
                        {formatDate(review.date)}
                      </span>
                    </div>
                    <p className="mt-3 whitespace-pre-line text-[14px] leading-5 text-navy/70">
                      “{review.comment}”
                    </p>
                    <div className="mt-4 flex items-center gap-2.5 border-t border-line/70 pt-3">
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-soft text-[12px] font-extrabold text-brand">
                        {review.userName.slice(0, 1).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-bold text-navy">
                          {review.userName}
                        </p>
                        <p className="text-[10.5px] text-muted">
                          Cliente registrado
                        </p>
                      </div>
                      <span className="ml-auto flex shrink-0 items-center gap-1 rounded-full bg-mint px-2 py-1 text-[11px] font-bold text-brand">
                        <Icon name="check-circle" size={9} />
                        Cuenta real
                      </span>
                    </div>
                  </article>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-line bg-white/60 p-8 text-center md:col-span-2">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-mist text-muted">
                    <Icon name="star" size={22} />
                  </span>
                  <h3 className="mt-3 text-[14px] font-extrabold text-navy">
                    Este producto todavía no tiene reseñas
                  </h3>
                  <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-4 text-muted">
                    Si ya lo compraste, inicia sesión y comparte tu experiencia
                    con otros clientes.
                  </p>
                </div>
              )}
            </div>

            <ReviewForm
              productId={product.id}
              productName={product.name}
              isLoggedIn={Boolean(session)}
            />
          </div>
        </div>
      </section>

      <section className="shell py-12 lg:py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Quizás también te interese</p>
            <h2 className="section-heading mt-2.5">Completa tu rutina</h2>
          </div>
          <Link
            href={`/productos?categoria=${product.categorySlug}`}
            className="group hidden items-center gap-2 text-[13.5px] font-extrabold text-navy transition hover:text-brand sm:flex"
          >
            Ver más
            <span className="grid h-7 w-7 place-items-center rounded-full border border-line transition group-hover:border-brand">
              <Icon name="arrow-right" size={12} />
            </span>
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </>
  );
}
