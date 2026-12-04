import Image from "next/image";
import Link from "next/link";

import { ProductCard } from "@/components/products/product-card";
import { FeaturedProducts } from "@/components/products/featured-products";
import { CategoryRail } from "@/components/shop/category-rail";
import { HeroCarousel } from "@/components/shop/hero-carousel";
import { NewsletterForm } from "@/components/shop/newsletter-form";
import { Icon, type IconName } from "@/components/ui/icons";
import { Rating } from "@/components/ui/rating";
import { getCatalog, getLatestReviews, getPopularCategories } from "@/lib/catalog";
import { formatDate, formatPrice } from "@/lib/format";

export const revalidate = 60;

const benefits: { icon: IconName; title: string; description: string }[] = [
  {
    icon: "truck",
    title: "Envío en 24 horas",
    description: "Recibe tus productos en la puerta de tu casa.",
  },
  {
    icon: "stethoscope",
    title: "Asesoría real",
    description: "Farmacéuticos certificados para acompañarte.",
  },
  {
    icon: "shield",
    title: "Compra segura",
    description: "Tus datos y pagos siempre protegidos.",
  },
  {
    icon: "home",
    title: "100 % en línea",
    description: "Compra desde casa con entrega a domicilio.",
  },
];

const promoCategories = [
  { label: "Dermocosmética", slug: "dermocosmetica" },
  { label: "Vitaminas", slug: "vitaminas" },
  { label: "Cuidado personal", slug: "cuidado-personal" },
  { label: "Botiquín", slug: "botiquin-salud" },
  { label: "Ofertas", slug: "ofertas" },
];

const testimonialTones = ["bg-[#f1f7f2]", "bg-[#fff4eb]", "bg-[#f2f4fb]"];

export default async function HomePage() {
  const [{ products, categories }, latestReviews, popularCategories] =
    await Promise.all([
      getCatalog(),
      getLatestReviews(3),
      getPopularCategories(6),
    ]);
  const promoProducts = products
    .filter((product) => product.oldPrice)
    .slice(0, 4);
  const offersToShow =
    promoProducts.length >= 4 ? promoProducts : products.slice(0, 4);
  const saved = offersToShow.reduce(
    (total, product) =>
      total + (product.oldPrice ? product.oldPrice - product.price : 0),
    0,
  );

  return (
    <>
      <HeroCarousel />

      <section className="border-b border-line/70">
        <div className="shell grid grid-cols-2 gap-x-3 gap-y-5 py-7 sm:gap-x-6 lg:grid-cols-4 lg:py-8">
          {benefits.map((benefit) => (
            <div
              key={benefit.title}
              className="flex items-start gap-2.5 sm:items-center sm:gap-3"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-soft text-brand sm:h-10 sm:w-10">
                <Icon name={benefit.icon} size={17} />
              </span>
              <div>
                <h3 className="text-[14px] font-extrabold text-navy sm:text-xs">
                  {benefit.title}
                </h3>
                <p className="mt-0.5 hidden text-[13px] leading-4 text-muted sm:block">
                  {benefit.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <CategoryRail categories={categories} popular={popularCategories} />

      <FeaturedProducts products={products} />

      <section className="shell pb-12 lg:pb-16">
        <div className="grid gap-4 lg:grid-cols-2">
          <article className="group relative min-h-[310px] overflow-hidden rounded-[28px] bg-gradient-to-br from-[#e5f3ea] via-[#d8edde] to-[#bfe1d2] p-7 sm:p-9">
            <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border-[38px] border-white/25" />
            <div className="absolute bottom-8 right-10 h-20 w-20 rounded-full bg-[#f8d8c9]/70 blur-md" />
            <div className="relative z-10 max-w-[60%]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1.5 text-[11.5px] font-extrabold uppercase tracking-[0.15em] text-brand">
                <Icon name="sparkles" size={11} />
                Nuevo ritual
              </span>
              <h3 className="mt-4 font-display text-[clamp(1.9rem,3.2vw,2.8rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-navy">
                Calma que se siente en tu piel.
              </h3>
              <p className="mt-3 max-w-[280px] text-[14.5px] leading-5 text-navy/65">
                Una rutina suave con ceramidas y niacinamida para pieles
                sensibles.
              </p>
              <Link
                href="/productos?categoria=dermocosmetica"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold text-brand shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                Descubrir la rutina
                <Icon name="arrow-right" size={13} />
              </Link>
              <p className="mt-4 text-[11.5px] font-semibold text-navy/40">
                *Precios especiales válidos hasta agotar stock.
              </p>
            </div>
            <div className="absolute bottom-0 right-[-25px] h-[85%] w-[47%] sm:right-3 sm:w-[43%]">
              <div className="absolute inset-x-0 bottom-0 top-8 overflow-hidden rounded-t-[160px] border-[5px] border-white/50 bg-[#c6ded0] shadow-xl">
                <Image
                  src="/products/p3.jpg"
                  alt="Sérum facial de niacinamida"
                  fill
                  sizes="(max-width: 1024px) 30vw, 250px"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
              </div>
            </div>
          </article>

          <article className="group relative min-h-[310px] overflow-hidden rounded-[28px] bg-navy p-7 text-white sm:p-9">
            <div className="dotted-grid absolute inset-0 opacity-10" />
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand/50 blur-2xl" />
            <div className="absolute -bottom-20 right-[30%] h-48 w-48 rounded-full bg-coral/20 blur-2xl" />
            <div className="relative z-10 max-w-[58%]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 py-1.5 text-[11.5px] font-extrabold uppercase tracking-[0.15em] text-mint-deep backdrop-blur">
                <Icon name="shield" size={11} />
                Hasta 25% off
              </span>
              <h3 className="mt-4 font-display text-[clamp(1.9rem,3.2vw,2.8rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
                Defensas que se sienten.
              </h3>
              <p className="mt-3 max-w-[280px] text-[14.5px] leading-5 text-white/55">
                Vitaminas y minerales para acompañar tus días con más energía.
              </p>
              <Link
                href="/productos?categoria=vitaminas"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-coral px-4 py-2.5 text-[13px] font-extrabold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#e4526d]"
              >
                Explorar vitaminas
                <Icon name="arrow-right" size={13} />
              </Link>
              <div className="mt-5 flex items-center gap-2 text-[12px] text-white/40">
                <Icon name="truck" size={12} />
                Envío gratis desde $50
              </div>
            </div>
            <div className="absolute bottom-0 right-[-10px] h-[82%] w-[45%]">
              <div className="absolute inset-0 rounded-tl-[120px] rounded-br-[20px] border-[5px] border-white/10 bg-white/5 p-1.5">
                <div className="relative h-full w-full overflow-hidden rounded-tl-[110px] rounded-br-[14px]">
                  <Image
                    src="/products/p11.jpg"
                    alt="Vitaminas y suplementos"
                    fill
                    sizes="(max-width: 1024px) 30vw, 240px"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
              </div>
            </div>
            <div className="absolute bottom-8 left-7 flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-3 py-2 backdrop-blur sm:left-9">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-mint-deep text-navy">
                <Icon name="check" size={12} />
              </span>
              <span className="text-[12px] font-semibold text-white/80">
                Fórmulas con respaldo farmacéutico
              </span>
            </div>
          </article>
        </div>
      </section>

      <section className="bg-cream/80 py-12 lg:py-16">
        <div className="shell">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Por tiempo limitado</p>
              <h2 className="section-heading mt-2.5">Promociones especiales</h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {promoCategories.map((category, index) => (
                <Link
                  key={category.slug}
                  href={`/productos?categoria=${category.slug}`}
                  className={`rounded-full border px-3.5 py-2 text-[12.5px] font-bold transition hover:border-brand hover:bg-white hover:text-brand ${
                    index === promoCategories.length - 1
                      ? "border-coral/30 bg-coral-soft text-coral"
                      : "border-line bg-white/70 text-navy"
                  }`}
                >
                  {category.label}
                </Link>
              ))}
              <Link
                href="/productos?categoria=ofertas"
                className="hidden text-[13px] font-extrabold text-navy underline-offset-4 transition hover:text-brand hover:underline sm:block"
              >
                Ver todas
              </Link>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {offersToShow.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-line/70 bg-white/55 px-4 py-2.5 text-center text-[13px] font-semibold text-muted">
            <Icon name="tag" size={13} className="text-coral" />
            Ahorra hasta {formatPrice(saved)} en esta selección de productos
          </div>
        </div>
      </section>

      <section className="shell py-14 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[.9fr_1.1fr] lg:gap-16">
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -left-5 -top-5 h-24 w-24 rounded-full border-[22px] border-brand-soft" />
            <div className="dotted-grid absolute -bottom-6 -right-4 h-32 w-32 opacity-30" />
            <div className="relative overflow-hidden rounded-[28px] border border-line bg-sand p-2.5 shadow-[0_30px_70px_-35px_rgba(11,47,74,0.4)]">
              <div className="relative aspect-[4/4.7] overflow-hidden rounded-[20px] bg-[#e7e2d8]">
                <Image
                  src="/img/hero-pharmacist.jpg"
                  alt="Farmacéutico de San Melvin revisando un medicamento"
                  fill
                  sizes="(max-width: 1024px) 90vw, 430px"
                  className="object-cover object-[50%_25%]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/45 via-transparent to-transparent" />
                <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/25 bg-white/90 p-4 backdrop-blur">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand text-white">
                      <Icon name="stethoscope" size={18} />
                    </span>
                    <div>
                      <p className="text-[13px] font-extrabold text-navy">
                        Farmacéuticos certificados
                      </p>
                      <p className="mt-0.5 text-[12px] text-muted">
                        Acompañándote en cada paso
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -right-3 top-10 rounded-2xl border border-line bg-white p-3 shadow-[0_16px_40px_-22px_rgba(11,47,74,.35)] sm:-right-8">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-amber-50 text-gold">
                  <Icon name="award" size={16} />
                </span>
                <div>
                  <p className="text-[15px] font-extrabold text-navy">15+ años</p>
                  <p className="text-[11.5px] text-muted">cuidando de ti</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <p className="eyebrow">Cercanía de verdad</p>
            <h2 className="section-heading mt-3 max-w-lg text-balance">
              Tu bienestar no es una transacción. Es una conversación.
            </h2>
            <p className="mt-4 max-w-lg text-[16px] leading-6 text-muted">
              En Farmacia San Melvin creemos que cada persona necesita algo
              distinto. Por eso combinamos productos de calidad con un equipo
              que escucha, orienta y te acompaña antes y después de tu compra.
            </p>

            <div className="mt-7 grid gap-3">
              {[
                {
                  icon: "stethoscope" as IconName,
                  title: "Atención personalizada",
                  text: "Conversamos contigo para entender qué necesitas.",
                },
                {
                  icon: "shield" as IconName,
                  title: "Recomendaciones responsables",
                  text: "Solo sugerimos lo que realmente puede ayudarte.",
                },
                {
                  icon: "heart" as IconName,
                  title: "Seguimiento cercano",
                  text: "Estamos disponibles para tus dudas y tu tratamiento.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-2xl border border-transparent p-2 transition hover:border-line hover:bg-cream/60"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                    <Icon name={item.icon} size={18} />
                  </span>
                  <div>
                    <h3 className="text-xs font-extrabold text-navy">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[14px] leading-5 text-muted">
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/contacto" className="btn btn-primary px-5">
                Hablar con un especialista
                <Icon name="arrow-right" size={15} />
              </Link>
              <span className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-white px-3.5 py-2.5 text-[12.5px] font-bold text-brand shadow-sm">
                <Icon name="shield" size={14} />
                Compra 100 % en línea y protegida
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line/70 bg-[#fcfbf7] py-12 lg:py-16">
        <div className="shell">
          <div className="mx-auto max-w-xl text-center">
            <p className="eyebrow justify-center">Clientes registrados</p>
            <h2 className="section-heading mt-2.5">Palabras que nos cuidan</h2>
            <p className="mx-auto mt-3 max-w-md text-[14px] leading-5 text-muted">
              Solo mostramos reseñas reales de personas con una cuenta en
              Farmacia San Melvin.
            </p>
          </div>

          {latestReviews.length > 0 ? (
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {latestReviews.map((review, index) => (
                <figure
                  key={review.id}
                  className={`relative flex flex-col rounded-[22px] border border-line/50 p-6 ${testimonialTones[index % testimonialTones.length]}`}
                >
                  <span className="absolute right-5 top-4 font-display text-5xl leading-none text-navy/10">
                    ”
                  </span>
                  <div className="flex items-center justify-between gap-3">
                    <Rating value={review.rating} size={11} />
                    <span className="text-[11px] font-semibold text-muted">
                      {formatDate(review.date)}
                    </span>
                  </div>
                  <blockquote className="mt-4 line-clamp-5 flex-1 text-[15px] leading-6 text-navy/75">
                    “{review.comment}”
                  </blockquote>
                  <figcaption className="mt-5 flex items-center gap-2.5 border-t border-navy/[0.06] pt-4">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-[13px] font-extrabold text-brand shadow-sm">
                      {review.userName.slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-extrabold text-navy">
                        {review.userName}
                      </p>
                      <Link
                        href={`/productos/${review.productSlug}`}
                        className="mt-0.5 block truncate text-[11.5px] text-muted transition hover:text-brand"
                      >
                        {review.productName}
                      </Link>
                    </div>
                    <Icon
                      name="check-circle"
                      size={14}
                      className="ml-auto shrink-0 text-brand/60"
                    />
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <div className="mx-auto mt-8 max-w-2xl rounded-[24px] border border-dashed border-line bg-white p-8 text-center sm:p-10">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-mist text-muted">
                <Icon name="star" size={24} />
              </span>
              <h3 className="mt-4 text-[16px] font-extrabold text-navy">
                Aún no hay opiniones publicadas
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-[13.5px] leading-5 text-muted">
                Las reseñas aparecerán aquí cuando nuestros clientes registrados
                compartan su experiencia. No publicamos testimonios inventados.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <Link href="/productos" className="btn btn-primary px-5">
                  Ver productos
                  <Icon name="arrow-right" size={14} />
                </Link>
                <Link
                  href="/registro"
                  className="btn border border-line bg-white px-5 text-navy hover:border-brand hover:text-brand"
                >
                  Crear cuenta
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="shell py-12 lg:py-16">
        <div className="relative overflow-hidden rounded-[30px] bg-brand-soft">
          <div className="dotted-grid absolute inset-0 opacity-20" />
          <div className="absolute -left-16 -top-24 h-64 w-64 rounded-full border-[40px] border-white/40" />
          <div className="absolute -bottom-28 right-[36%] h-64 w-64 rounded-full bg-white/40 blur-2xl" />

          <div className="relative grid items-center gap-8 px-6 py-9 sm:px-10 lg:grid-cols-[1.05fr_.95fr] lg:px-14 lg:py-12">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1.5 text-[12px] font-extrabold uppercase tracking-[0.15em] text-brand">
                <Icon name="mail" size={12} />
                Comunidad San Melvin
              </span>
              <h2 className="mt-4 max-w-lg font-display text-[clamp(1.8rem,3vw,2.7rem)] font-semibold leading-[1.04] tracking-[-0.045em] text-navy">
                Tu bienestar, directo a tu correo.
              </h2>
              <p className="mt-3 max-w-md text-[15px] leading-5 text-navy/60">
                Recibe consejos de nuestros farmacéuticos, novedades y
                descuentos exclusivos. Lo importante, sin ruido.
              </p>
              <div className="mt-5">
                <NewsletterForm />
              </div>
            </div>

            <div className="relative hidden h-[230px] lg:block">
              <div className="absolute right-4 top-0 w-[210px] -rotate-3 rounded-2xl border border-white/80 bg-white p-4 shadow-[0_18px_40px_-24px_rgba(11,47,74,.4)]">
                <div className="flex items-center justify-between">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-coral-soft text-coral">
                    <Icon name="heart" size={15} filled />
                  </span>
                  <span className="rounded-full bg-mint px-2 py-1 text-[11px] font-extrabold text-brand">
                    NUEVO
                  </span>
                </div>
                <p className="mt-3 text-[13px] font-extrabold uppercase tracking-wide text-brand">
                  Consejo de la semana
                </p>
                <p className="mt-1.5 text-[15px] font-bold leading-5 text-navy">
                  Cómo proteger tu barrera cutánea en climas fríos.
                </p>
                <p className="mt-3 flex items-center gap-1 text-[12px] font-bold text-brand">
                  Leer artículo
                  <Icon name="arrow-right" size={10} />
                </p>
              </div>
              <div className="absolute bottom-0 left-0 w-[190px] rotate-2 rounded-2xl border border-white/80 bg-navy p-4 text-white shadow-[0_18px_40px_-24px_rgba(11,47,74,.6)]">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-gold">
                    <Icon name="gift" size={15} />
                  </span>
                  <p className="text-[12px] font-semibold text-white/55">
                    Solo suscriptores
                  </p>
                </div>
                <p className="mt-3 font-display text-3xl font-semibold">
                  10% dto.
                </p>
                <p className="mt-1 text-[12px] leading-4 text-white/55">
                  En tu primera compra de dermocosmética.
                </p>
                <span className="mt-3 block rounded-lg bg-white/10 px-2 py-1.5 text-center text-[11.5px] font-bold text-mint-deep">
                  Código: PIEL10
                </span>
              </div>
              <div className="absolute bottom-14 right-0 grid h-14 w-14 place-items-center rounded-full bg-white text-brand shadow-lg">
                <Icon name="sparkles" size={22} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
