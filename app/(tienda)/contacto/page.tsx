import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { ContactForm } from "@/components/shop/contact-form";
import { Icon } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Habla con el equipo de Farmacia San Melvin: asesoría farmacéutica en línea, pedidos y entregas a domicilio en todo El Salvador.",
};

const contactCards = [
  {
    icon: "phone" as const,
    label: "Llámanos",
    value: "+503 2250-1100",
    helper: "Lun–Sáb de 8:00 a 20:00",
    href: "tel:+50322501100",
    tone: "bg-brand-soft text-brand",
  },
  {
    icon: "whatsapp" as const,
    label: "WhatsApp",
    value: "+503 7000-1100",
    helper: "Respuesta en minutos",
    href: "https://wa.me/50370001100",
    tone: "bg-mint text-brand-deep",
  },
  {
    icon: "mail" as const,
    label: "Correo",
    value: "hola@sanmelvin.com",
    helper: "Respondemos en menos de 24 h",
    href: "mailto:hola@sanmelvin.com",
    tone: "bg-coral-soft text-coral",
  },
];

const faqs = [
  {
    question: "¿Dónde están ubicados?",
    answer:
      "Farmacia San Melvin es una farmacia 100 % en línea. No tenemos sucursales ni puntos de retiro físicos: atendemos todo El Salvador desde nuestra operación digital y llevamos tus productos hasta la puerta de tu casa.",
  },
  {
    question: "¿Hacen entregas a domicilio en todo El Salvador?",
    answer:
      "Sí. Entregamos en todo el territorio salvadoreño. El costo de envío es de $4.90 y es gratis en compras desde $50. Los pedidos confirmados antes de las 3:00 p. m. suelen entregarse el siguiente día hábil.",
  },
  {
    question: "¿Cómo hago un pedido?",
    answer:
      "Agrega tus productos al carrito, completa tus datos de entrega y elige tu método de pago. Puedes comprar con tu cuenta o sin registrarte. Al finalizar recibirás la confirmación de tu pedido por correo.",
  },
  {
    question: "¿Puedo solicitar asesoría farmacéutica en línea?",
    answer:
      "Por supuesto. Escríbenos por WhatsApp o completa el formulario seleccionando “Asesoría farmacéutica”. Un profesional revisará tu consulta y te responderá de forma personalizada, sin necesidad de visitar un local.",
  },
  {
    question: "¿Los productos son originales y están garantizados?",
    answer:
      "Todos nuestros productos provienen de distribuidores autorizados y cuentan con registro sanitario vigente. Si tienes alguna duda sobre un lote o presentación, podemos ayudarte por cualquiera de nuestros canales.",
  },
];

const steps = [
  {
    icon: "bag" as const,
    title: "1. Elige tus productos",
    text: "Explora el catálogo y agrega lo que necesitas al carrito. Puedes comprar con o sin cuenta.",
  },
  {
    icon: "stethoscope" as const,
    title: "2. Recibe asesoría",
    text: "Si tienes dudas, escríbenos por WhatsApp o desde el formulario. Te orientamos antes de pagar.",
  },
  {
    icon: "truck" as const,
    title: "3. Recibe en tu casa",
    text: "Confirmamos tu pedido y lo enviamos a tu domicilio en cualquier punto de El Salvador.",
  },
];

export default function ContactPage() {
  return (
    <>
      <section className="border-b border-line bg-[#f2f7f3]">
        <div className="shell py-10 lg:py-14">
          <nav className="flex items-center gap-1.5 text-[12.5px] font-semibold text-muted">
            <Link href="/" className="transition hover:text-brand">
              Inicio
            </Link>
            <Icon name="chevron-right" size={10} />
            <span className="text-navy">Contacto</span>
          </nav>
          <div className="mt-5 grid items-center gap-8 lg:grid-cols-[1.05fr_.95fr]">
            <div>
              <p className="eyebrow">Atención 100 % en línea</p>
              <h1 className="mt-3 max-w-2xl font-display text-[clamp(2.4rem,4.7vw,4.1rem)] font-semibold leading-[0.98] tracking-[-0.055em] text-navy">
                Conversemos. Tu salud merece tiempo.
              </h1>
              <p className="mt-4 max-w-lg text-[15px] leading-6 text-muted">
                Resuelve tus dudas, solicita una recomendación o cuéntanos cómo
                podemos ayudarte. Atendemos desde San Salvador a todo El
                Salvador, sin sucursales: todo el proceso es digital y con
                entrega a domicilio.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <a
                  href="https://wa.me/50370001100"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                >
                  <Icon name="whatsapp" size={16} />
                  Hablar por WhatsApp
                </a>
                <a href="tel:+50322501100" className="btn btn-secondary">
                  <Icon name="phone" size={15} />
                  Llamar ahora
                </a>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -left-3 -top-3 h-20 w-20 rounded-full bg-[#f8d8c9]/70" />
              <div className="relative overflow-hidden rounded-[26px] border border-white/80 bg-white p-2.5 shadow-[0_25px_60px_-32px_rgba(11,47,74,.4)]">
                <div className="relative h-52 overflow-hidden rounded-[20px]">
                  <Image
                    src="/img/p9-new.jpg"
                    alt="Productos de cuidado personal de Farmacia San Melvin"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 520px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/70 via-transparent to-transparent" />
                  <span className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1.5 text-[11px] font-extrabold text-brand backdrop-blur">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    En línea ahora
                  </span>
                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between">
                    <div>
                      <p className="text-[12px] font-extrabold uppercase tracking-[0.15em] text-white/55">
                        Farmacia digital
                      </p>
                      <p className="mt-1 text-[15px] font-extrabold text-white">
                        San Salvador · El Salvador
                      </p>
                      <p className="mt-0.5 text-[12px] text-white/55">
                        Entregas en todo el país
                      </p>
                    </div>
                    <Link
                      href="/productos"
                      className="grid h-9 w-9 place-items-center rounded-full bg-white text-brand"
                      aria-label="Ver productos"
                    >
                      <Icon name="arrow-up-right" size={15} />
                    </Link>
                  </div>
                </div>
                <div className="grid grid-cols-3 divide-x divide-line py-3">
                  {[
                    { day: "Lun – Vie", time: "8:00 – 20:00" },
                    { day: "Sábado", time: "8:00 – 20:00" },
                    { day: "Domingo", time: "9:00 – 14:00" },
                  ].map((schedule) => (
                    <div key={schedule.day} className="px-2 text-center">
                      <p className="text-[10.5px] font-bold uppercase tracking-wide text-muted">
                        {schedule.day}
                      </p>
                      <p className="mt-1 text-[11.5px] font-extrabold text-navy">
                        {schedule.time}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="shell py-10 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-[.75fr_1.25fr] lg:gap-12">
          <div>
            <p className="eyebrow">Canales de atención</p>
            <h2 className="section-heading mt-2.5">Elige cómo contactarnos</h2>
            <p className="mt-3 max-w-sm text-[14.5px] leading-5 text-muted">
              No importa el canal: siempre vas a encontrar a una persona real
              dispuesta a ayudarte.
            </p>

            <div className="mt-6 space-y-2.5">
              {contactCards.map((card) => (
                <a
                  key={card.label}
                  href={card.href}
                  target={card.href.startsWith("http") ? "_blank" : undefined}
                  rel={card.href.startsWith("http") ? "noreferrer" : undefined}
                  className="group flex items-center gap-3 rounded-2xl border border-line bg-white p-3.5 transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-[0_15px_35px_-25px_rgba(11,47,74,.35)]"
                >
                  <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${card.tone}`}
                  >
                    <Icon name={card.icon} size={17} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">
                      {card.label}
                    </span>
                    <span className="mt-0.5 block truncate text-[14px] font-extrabold text-navy">
                      {card.value}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-muted">
                      {card.helper}
                    </span>
                  </span>
                  <Icon
                    name="arrow-up-right"
                    size={14}
                    className="text-muted transition group-hover:text-brand"
                  />
                </a>
              ))}
            </div>

            <div className="mt-5 rounded-2xl border border-brand/15 bg-brand-soft/60 p-4">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-brand">
                  <Icon name="stethoscope" size={17} />
                </span>
                <div>
                  <p className="text-[13px] font-extrabold text-navy">
                    Asesoría farmacéutica gratuita
                  </p>
                  <p className="mt-1 text-[12px] leading-4 text-muted">
                    ¿No sabes qué producto elegir? Cuéntanos tu caso y te
                    orientamos con responsabilidad, sin salir de casa.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-3 rounded-2xl border border-line bg-white p-4" id="envios">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-coral-soft text-coral">
                  <Icon name="truck" size={17} />
                </span>
                <div>
                  <p className="text-[13px] font-extrabold text-navy">
                    Envíos a todo El Salvador
                  </p>
                  <p className="mt-1 text-[12px] leading-4 text-muted">
                    $4.90 de envío y gratis desde $50. Pedidos antes de las
                    3:00 p. m. salen el mismo día hábil.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[26px] border border-line bg-white p-5 shadow-[0_20px_50px_-42px_rgba(11,47,74,.4)] sm:p-7">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-soft text-brand">
                <Icon name="mail" size={18} />
              </span>
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-[-0.03em] text-navy">
                  Envíanos un mensaje
                </h2>
                <p className="mt-0.5 text-[12px] text-muted">
                  Cuéntanos qué necesitas. Te responderemos pronto.
                </p>
              </div>
            </div>
            <div className="mt-5">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-cream/70 py-12 lg:py-16">
        <div className="shell">
          <div className="max-w-xl">
            <p className="eyebrow">Comprar es simple</p>
            <h2 className="section-heading mt-2.5">
              Así funciona la farmacia en línea
            </h2>
            <p className="mt-3 text-[14.5px] leading-5 text-muted">
              Sin filas y sin traslados: todo el proceso ocurre en línea y tu
              pedido llega a la puerta de tu casa.
            </p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {steps.map((step) => (
              <article
                key={step.title}
                className="rounded-[22px] border border-line bg-white p-5 shadow-[0_15px_40px_-35px_rgba(11,47,74,.4)]"
              >
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-soft text-brand">
                  <Icon name={step.icon} size={20} />
                </span>
                <h3 className="mt-4 text-[15px] font-extrabold text-navy">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-[13px] leading-5 text-muted">
                  {step.text}
                </p>
              </article>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-brand/15 bg-white p-4">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-mint text-brand-deep">
              <Icon name="shield" size={17} />
            </span>
            <p className="flex-1 text-[13px] leading-5 text-navy/75">
              Compra protegida: tus datos y pagos viajan cifrados. No pedimos
              información médica sensible por canales públicos.
            </p>
            <Link
              href="/productos"
              className="btn btn-primary h-10 px-4 text-[12.5px]"
            >
              Empezar a comprar
              <Icon name="arrow-right" size={13} />
            </Link>
          </div>
        </div>
      </section>

      <section className="shell py-12 lg:py-16">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <p className="eyebrow justify-center">Preguntas frecuentes</p>
            <h2 className="section-heading mt-2.5">
              Resolver dudas es parte de cuidarte
            </h2>
          </div>
          <div className="mt-7 divide-y divide-line rounded-2xl border border-line bg-white px-5">
            {faqs.map((faq) => (
              <details key={faq.question} className="group py-1">
                <summary className="flex cursor-pointer items-center justify-between gap-4 py-4 text-[14px] font-extrabold text-navy">
                  {faq.question}
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-mist text-muted transition group-open:rotate-45 group-open:bg-brand-soft group-open:text-brand">
                    <Icon name="plus" size={12} />
                  </span>
                </summary>
                <p className="max-w-2xl pb-4 text-[13.5px] leading-5 text-muted">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
          <p className="mt-5 text-center text-[12.5px] text-muted">
            ¿No encontraste tu respuesta?{" "}
            <a
              href="https://wa.me/50370001100"
              target="_blank"
              rel="noreferrer"
              className="font-extrabold text-brand"
            >
              Escríbenos por WhatsApp
            </a>
          </p>
        </div>
      </section>

      <section className="border-t border-line bg-[#fbfdfc] py-12 lg:py-16">
        <div className="shell grid gap-6 lg:grid-cols-2">
          <article
            id="terminos"
            className="scroll-mt-28 rounded-[22px] border border-line bg-white p-6"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-soft text-brand">
              <Icon name="shield" size={18} />
            </span>
            <h2 className="mt-4 font-display text-xl font-semibold tracking-[-0.03em] text-navy">
              Términos y condiciones
            </h2>
            <div className="mt-3 space-y-3 text-[13.5px] leading-5 text-muted">
              <p>
                Al comprar en Farmacia San Melvin aceptas que la tienda opera
                únicamente en línea dentro de El Salvador. Los precios se
                muestran en dólares estadounidenses e incluyen IVA.
              </p>
              <p>
                Los pedidos están sujetos a disponibilidad de inventario y a la
                validación de los datos de entrega. Si un producto no está
                disponible después del pago, te contactaremos para ofrecerte un
                reemplazo o el reembolso correspondiente.
              </p>
              <p>
                Los medicamentos que requieren receta solo se despachan tras la
                validación de la misma por parte de nuestro equipo
                farmacéutico. La información del sitio es orientativa y no
                sustituye una consulta médica presencial.
              </p>
            </div>
          </article>

          <article
            id="privacidad"
            className="scroll-mt-28 rounded-[22px] border border-line bg-white p-6"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-coral-soft text-coral">
              <Icon name="lock" size={18} />
            </span>
            <h2 className="mt-4 font-display text-xl font-semibold tracking-[-0.03em] text-navy">
              Política de privacidad
            </h2>
            <div className="mt-3 space-y-3 text-[13.5px] leading-5 text-muted">
              <p>
                Usamos tus datos personales solo para procesar pedidos,
                coordinar entregas y brindarte soporte. No vendemos ni
                compartimos tu información con terceros ajenos a la operación
                de la tienda.
              </p>
              <p>
                Las contraseñas se almacenan cifradas y las sesiones usan
                cookies seguras. Puedes solicitar la actualización o eliminación
                de tu cuenta escribiendo a hola@sanmelvin.com.
              </p>
              <p>
                Los pagos se procesan mediante pasarelas certificadas. Farmacia
                San Melvin no almacena números de tarjeta ni códigos de
                seguridad en sus servidores.
              </p>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
