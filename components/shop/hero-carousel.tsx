"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Icon } from "@/components/ui/icons";

const slides = [
  {
    eyebrow: "Dermocosmética · Nueva temporada",
    title: "Cuida tu piel, cuida de ti.",
    description:
      "Rutinas simples y efectivas con activos que respetan tu barrera cutánea. Encuentra tu favorito hoy.",
    primaryLabel: "Comprar dermocosmética",
    primaryHref: "/productos?categoria=dermocosmetica",
    secondaryLabel: "Ver ofertas",
    secondaryHref: "/productos?categoria=ofertas",
    bg: "bg-[#e2f0e8]",
    orb: "bg-[#b9dfcd]",
    accent: "bg-[#f8d8c9]",
    mainImage: "/products/p5.jpg",
    miniImage: "/products/p3.jpg",
    miniTitle: "Sérum niacinamida",
    miniPrice: "$18.90",
    floatingLabel: "Hidratación 24h",
    badge: "-20%",
  },
  {
    eyebrow: "Bienestar diario",
    title: "Más defensas. Más tú.",
    description:
      "Vitaminas y minerales que te acompañan en cada día. Fórmulas seleccionadas por nuestro equipo farmacéutico.",
    primaryLabel: "Explorar vitaminas",
    primaryHref: "/productos?categoria=vitaminas",
    secondaryLabel: "Conoce más",
    secondaryHref: "/contacto",
    bg: "bg-[#f7ead7]",
    orb: "bg-[#f0d7b0]",
    accent: "bg-[#cde8dd]",
    mainImage: "/products/p2.jpg",
    miniImage: "/products/p7.jpg",
    miniTitle: "Multivitamínico",
    miniPrice: "$14.75",
    floatingLabel: "Energía cada día",
    badge: "Top",
  },
  {
    eyebrow: "Salud para toda la familia",
    title: "Lo esencial, siempre a mano.",
    description:
      "Un botiquín bien equipado te da tranquilidad. Productos confiables con entrega a domicilio en 24 horas.",
    primaryLabel: "Preparar mi botiquín",
    primaryHref: "/productos?categoria=botiquin-salud",
    secondaryLabel: "Hablar con un especialista",
    secondaryHref: "/contacto",
    bg: "bg-[#e8edf5]",
    orb: "bg-[#ced9ed]",
    accent: "bg-[#f8d8c9]",
    mainImage: "/products/p1.jpg",
    miniImage: "/products/p10.jpg",
    miniTitle: "Kit de protección",
    miniPrice: "$5.90",
    floatingLabel: "Entrega en 24h",
    badge: "Esencial",
  },
];

export function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [paused, active]);

  const goTo = (index: number) => {
    setActive((index + slides.length) % slides.length);
  };

  return (
    <section
      className="shell pt-4 sm:pt-5"
      aria-label="Colecciones destacadas"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative overflow-hidden rounded-[26px] sm:rounded-[32px]">
        {slides.map((slide, index) => {
          const isActive = index === active;

          return (
            <div
              key={slide.title}
              aria-hidden={!isActive}
              className={`${slide.bg} transition-opacity duration-700 ${
                isActive
                  ? "relative z-10 opacity-100"
                  : "pointer-events-none absolute inset-0 z-0 opacity-0"
              }`}
            >
              <div className={`absolute -right-28 -top-40 h-[420px] w-[420px] rounded-full ${slide.orb} opacity-70 blur-[2px]`} />
              <div className={`absolute -bottom-32 right-[34%] h-64 w-64 rounded-full ${slide.accent} opacity-55 blur-xl`} />
              <div className="dotted-grid absolute bottom-8 left-[42%] h-24 w-24 opacity-20" />

              <div className="relative grid min-h-[510px] items-center gap-3 px-5 py-8 sm:px-8 lg:grid-cols-[1.04fr_.96fr] lg:px-12 lg:py-0 xl:px-16">
                <div className="relative z-10 max-w-xl py-2 sm:py-5 lg:py-14">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/55 px-3.5 py-2 text-[12px] font-extrabold uppercase tracking-[0.15em] text-brand-dark shadow-sm backdrop-blur sm:text-[13px]">
                    <Icon name="sparkles" size={13} />
                    {slide.eyebrow}
                  </span>

                  <h1 className="mt-5 max-w-[560px] font-display text-[clamp(2.6rem,5.4vw,4.6rem)] font-semibold leading-[0.94] tracking-[-0.055em] text-navy">
                    {slide.title}
                  </h1>

                  <p className="mt-5 max-w-md text-[16px] font-medium leading-6 text-navy/65 sm:text-sm">
                    {slide.description}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-7">
                    <Link
                      href={slide.primaryHref}
                      tabIndex={isActive ? 0 : -1}
                      className="btn btn-primary min-h-[46px] rounded-xl px-5 text-[14.5px]"
                    >
                      {slide.primaryLabel}
                      <Icon name="arrow-right" size={15} />
                    </Link>
                    <Link
                      href={slide.secondaryHref}
                      tabIndex={isActive ? 0 : -1}
                      className="btn min-h-[46px] rounded-xl border border-navy/10 bg-white/55 px-5 text-[14.5px] text-navy backdrop-blur transition hover:bg-white"
                    >
                      {slide.secondaryLabel}
                    </Link>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-navy/10 bg-white/70 px-3 py-2 text-[12px] font-bold text-navy/65">
                      <Icon name="truck" size={13} className="text-brand" />
                      Entrega a domicilio en todo El Salvador
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-navy/10 bg-white/70 px-3 py-2 text-[12px] font-bold text-navy/65">
                      <Icon name="shield" size={13} className="text-brand" />
                      Compra 100 % en línea
                    </span>
                  </div>
                </div>

                <div className="relative h-[300px] sm:h-[350px] lg:h-[480px]">
                  <div className="absolute inset-x-6 bottom-0 top-8 sm:inset-x-12 lg:inset-x-4 lg:top-10">
                    <div className="relative h-full w-full">
                      <div className="absolute right-[7%] top-0 h-[84%] w-[58%] overflow-hidden rounded-t-[160px] rounded-b-[28px] border-[6px] border-white/55 bg-sand shadow-[0_28px_60px_-28px_rgba(11,47,74,0.45)]">
                        <Image
                          src={slide.mainImage}
                          alt=""
                          fill
                          priority={index === 0}
                          sizes="(max-width: 1024px) 42vw, 300px"
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-navy/25 via-transparent to-transparent" />
                      </div>

                      <div className="absolute bottom-[8%] left-0 w-[185px] rotate-[-4deg] rounded-2xl border border-white/80 bg-white/90 p-2.5 shadow-[0_18px_40px_-18px_rgba(11,47,74,0.4)] backdrop-blur-md sm:w-[210px]">
                        <div className="flex gap-2.5">
                          <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-sand">
                            <Image
                              src={slide.miniImage}
                              alt=""
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          </span>
                          <span className="min-w-0 pt-0.5">
                            <span className="block text-[11px] font-extrabold uppercase tracking-[0.13em] text-brand">
                              Favorito del mes
                            </span>
                            <span className="mt-1 block truncate text-[14px] font-extrabold text-navy">
                              {slide.miniTitle}
                            </span>
                            <span className="mt-0.5 block text-[14px] font-bold text-coral">
                              {slide.miniPrice}
                            </span>
                          </span>
                        </div>
                      </div>

                      <div className="absolute left-[8%] top-[15%] flex items-center gap-2 rounded-xl border border-white/70 bg-white/80 px-3 py-2 shadow-lg backdrop-blur sm:left-[12%]">
                        <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-soft text-brand">
                          <Icon name="truck" size={12} />
                        </span>
                        <span className="text-[12px] font-bold text-navy">
                          {slide.floatingLabel}
                        </span>
                      </div>

                      <div className="absolute right-[1%] top-[16%] flex h-16 w-16 rotate-12 items-center justify-center rounded-full bg-coral text-center text-[13px] font-extrabold leading-tight text-white shadow-lg sm:h-[74px] sm:w-[74px]">
                        {slide.badge}
                        <br />
                        hoy
                      </div>

                      <Icon
                        name="plus"
                        size={22}
                        className="absolute right-[38%] top-[38%] text-brand/40"
                      />
                      <Icon
                        name="sparkles"
                        size={24}
                        className="absolute bottom-[28%] right-[5%] text-gold"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        <div className="relative z-20 flex items-center justify-between px-5 pb-4 sm:px-8 lg:absolute lg:inset-x-0 lg:bottom-5 lg:px-12 xl:px-16">
          <div className="flex items-center gap-1.5">
            {slides.map((slide, index) => (
              <button
                key={slide.title}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Ir a la presentación ${index + 1}`}
                aria-current={active === index}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  active === index
                    ? "w-7 bg-navy"
                    : "w-1.5 bg-navy/20 hover:bg-navy/40"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => goTo(active - 1)}
              className="grid h-8 w-8 place-items-center rounded-full border border-navy/10 bg-white/60 text-navy backdrop-blur transition hover:bg-white"
              aria-label="Presentación anterior"
            >
              <Icon name="chevron-left" size={15} />
            </button>
            <button
              type="button"
              onClick={() => goTo(active + 1)}
              className="grid h-8 w-8 place-items-center rounded-full border border-navy/10 bg-white/60 text-navy backdrop-blur transition hover:bg-white"
              aria-label="Siguiente presentación"
            >
              <Icon name="chevron-right" size={15} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
