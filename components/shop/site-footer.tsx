import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { Icon } from "@/components/ui/icons";

const shopLinks = [
  { label: "Todos los productos", href: "/productos" },
  { label: "Medicamentos", href: "/productos?categoria=medicamentos" },
  { label: "Vitaminas", href: "/productos?categoria=vitaminas" },
  { label: "Dermocosmética", href: "/productos?categoria=dermocosmetica" },
  { label: "Ofertas", href: "/productos?categoria=ofertas" },
];

const helpLinks = [
  { label: "Mi cuenta", href: "/cuenta" },
  { label: "Estado de mi pedido", href: "/cuenta" },
  { label: "Contacto y ayuda", href: "/contacto" },
  { label: "Envíos y entregas", href: "/contacto#envios" },
  { label: "Asesoría farmacéutica", href: "/contacto" },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-navy text-white">
      <div className="dotted-grid absolute inset-0 opacity-[0.06]" />
      <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full border-[50px] border-white/[0.03]" />
      <div className="absolute -bottom-44 left-1/4 h-96 w-96 rounded-full bg-brand/20 blur-3xl" />

      <div className="shell relative">
        <div className="grid gap-10 border-b border-white/10 py-12 md:grid-cols-2 lg:grid-cols-[1.35fr_.8fr_.8fr_1fr] lg:py-16">
          <div>
            <Logo variant="light" />
            <p className="mt-5 max-w-xs text-[13px] leading-6 text-white/55">
              Más que una farmacia, tu espacio de confianza para cuidar de ti y
              de los tuyos. 100 % en línea, con atención cercana y productos
              seleccionados.
            </p>
            <div className="mt-6 space-y-3 text-[12px] text-white/65">
              <a
                href="tel:+50322501100"
                className="flex items-center gap-2.5 transition hover:text-white"
              >
                <Icon name="phone" size={14} className="text-mint-deep" />
                +503 2250-1100
              </a>
              <a
                href="https://wa.me/50370001100"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 transition hover:text-white"
              >
                <Icon name="whatsapp" size={14} className="text-mint-deep" />
                +503 7000-1100
              </a>
              <a
                href="mailto:hola@sanmelvin.com"
                className="flex items-center gap-2.5 transition hover:text-white"
              >
                <Icon name="mail" size={14} className="text-mint-deep" />
                hola@sanmelvin.com
              </a>
              <p className="flex items-start gap-2.5">
                <Icon
                  name="truck"
                  size={14}
                  className="mt-0.5 shrink-0 text-mint-deep"
                />
                Entregas a domicilio en todo El Salvador
              </p>
            </div>
            <div className="mt-6 flex gap-2">
              {[
                {
                  icon: "instagram" as const,
                  label: "Instagram",
                  href: "https://www.instagram.com/",
                },
                {
                  icon: "facebook" as const,
                  label: "Facebook",
                  href: "https://www.facebook.com/",
                },
                {
                  icon: "whatsapp" as const,
                  label: "WhatsApp",
                  href: "https://wa.me/50370001100",
                },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/70 transition hover:border-mint-deep hover:bg-white/10 hover:text-white"
                >
                  <Icon name={social.icon} size={15} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-white/40">
              Tienda
            </h3>
            <ul className="mt-4 space-y-3">
              {shopLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-[12.5px] text-white/65 transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-white/40">
              Te ayudamos
            </h3>
            <ul className="mt-4 space-y-3">
              {helpLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-[12.5px] text-white/65 transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-white/40">
              Atención en línea
            </h3>
            <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="flex items-center gap-2 text-[11px] font-bold text-white">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_0_4px_rgba(52,211,153,.12)]" />
                En línea ahora
              </p>
              <p className="mt-2 text-[11px] leading-5 text-white/55">
                Lunes a sábado
                <br />
                8:00 – 20:00
                <br />
                Domingo · 9:00 – 14:00
              </p>
              <p className="mt-2 border-t border-white/10 pt-2 text-[10px] leading-4 text-white/40">
                Farmacia 100 % en línea. Sin sucursales ni puntos de retiro
                físicos.
              </p>
              <Link
                href="/contacto"
                className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] font-bold text-mint-deep transition hover:text-white"
              >
                Contactar al equipo
                <Icon name="arrow-right" size={14} />
              </Link>
            </div>
            <p className="mt-4 text-[10px] leading-5 text-white/35">
              Proyecto académico de comercio electrónico. Los productos mostrados
              son referenciales.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 py-6 text-[10.5px] text-white/40 md:flex-row md:items-center md:justify-between">
          <p>
            © 2026 Farmacia San Melvin · San Salvador, El Salvador. Todos los
            derechos reservados.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/contacto#privacidad"
              className="transition hover:text-white"
            >
              Política de privacidad
            </Link>
            <Link
              href="/contacto#terminos"
              className="transition hover:text-white"
            >
              Términos y condiciones
            </Link>
            <span className="flex items-center gap-1.5 text-white/55">
              <Icon name="shield" size={12} className="text-mint-deep" />
              Pago seguro
            </span>
            <span className="hidden items-center gap-1.5 sm:flex">
              <Icon name="credit-card" size={13} />
              Visa · Mastercard · Pago contra entrega
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
