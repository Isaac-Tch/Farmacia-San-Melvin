import type { Metadata } from "next";
import Link from "next/link";

import { LogoutButton } from "@/components/account/logout-button";
import { Icon } from "@/components/ui/icons";
import { getSession } from "@/lib/auth";
import { getOrders, getLowStockProducts } from "@/lib/catalog";
import { formatDate, formatPrice, initials } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

export const metadata: Metadata = {
  title: "Mi cuenta",
  description: "Consulta tus pedidos, tus datos y tus beneficios San Melvin.",
};

const statusStyles: Record<OrderStatus, string> = {
  Pendiente: "bg-amber-50 text-amber-700",
  Preparando: "bg-blue-50 text-blue-700",
  Enviado: "bg-indigo-50 text-indigo-700",
  Entregado: "bg-mint text-brand-deep",
  Cancelado: "bg-coral-soft text-coral",
};

export default async function AccountPage() {
  const user = await getSession();

  if (!user) {
    return (
      <section className="shell py-12 lg:py-16">
        <div className="mx-auto max-w-4xl overflow-hidden rounded-[30px] border border-line bg-cream/40">
          <div className="grid items-center gap-8 p-7 sm:p-10 lg:grid-cols-[1fr_.85fr]">
            <div>
              <p className="eyebrow">Tu espacio personal</p>
              <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.02] tracking-[-0.05em] text-navy sm:text-5xl">
                Tu farmacia, más cerca de ti.
              </h1>
              <p className="mt-4 max-w-md text-[12px] leading-6 text-muted">
                Inicia sesión para consultar tus pedidos, guardar tus productos
                favoritos y disfrutar de beneficios pensados para tu bienestar.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link href="/login" className="btn btn-primary">
                  Iniciar sesión
                  <Icon name="arrow-right" size={15} />
                </Link>
                <Link href="/registro" className="btn btn-secondary">
                  Crear una cuenta
                </Link>
              </div>
              <div className="mt-7 grid gap-2 sm:grid-cols-3">
                {[
                  { icon: "package" as const, text: "Sigue tus pedidos" },
                  { icon: "heart" as const, text: "Guarda favoritos" },
                  { icon: "gift" as const, text: "Ofertas exclusivas" },
                ].map((benefit) => (
                  <div
                    key={benefit.text}
                    className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2.5"
                  >
                    <Icon name={benefit.icon} size={14} className="text-brand" />
                    <span className="text-[9px] font-bold text-navy">
                      {benefit.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute -right-3 -top-3 h-20 w-20 rounded-full bg-coral-soft" />
              <div className="relative rounded-[24px] border border-line bg-white p-5 shadow-[0_20px_50px_-30px_rgba(11,47,74,.35)]">
                <div className="flex items-center gap-3 border-b border-line pb-4">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-soft text-brand">
                    <Icon name="user" size={20} />
                  </span>
                  <div>
                    <p className="text-[11px] font-extrabold text-navy">
                      Tu cuenta San Melvin
                    </p>
                    <p className="mt-0.5 text-[8.5px] text-muted">
                      Siempre disponible para ti
                    </p>
                  </div>
                </div>
                <div className="space-y-3 pt-4">
                  {[
                    "Historial de compras seguro",
                    "Recomendaciones personalizadas",
                    "Entregas a domicilio en todo El Salvador",
                  ].map((item) => (
                    <p
                      key={item}
                      className="flex items-center gap-2 text-[9.5px] font-semibold text-navy/70"
                    >
                      <Icon
                        name="check-circle"
                        size={13}
                        className="text-brand"
                      />
                      {item}
                    </p>
                  ))}
                </div>
                <div className="mt-5 rounded-xl bg-mist p-3">
                  <p className="text-[8.5px] font-bold leading-4 text-muted">
                    Protegemos tus datos y tu historial de compras. Si necesitas
                    ayuda con tu cuenta, escríbenos desde la página de contacto.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const [orders, lowStock] = await Promise.all([
    getOrders(),
    getLowStockProducts(),
  ]);
  const firstName = user.name.split(" ")[0];
  const userOrders = orders
    .filter((order) => {
      const matchesEmail =
        order.email.toLowerCase() === user.email.toLowerCase();
      const matchesName =
        order.customer.toLowerCase() === user.name.toLowerCase();

      return (
        matchesEmail || matchesName || user.role === "Administrador"
      );
    })
    .slice(0, 4);
  const displayedOrders = userOrders;
  const totalSpent = displayedOrders
    .filter((order) => order.status !== "Cancelado")
    .reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="bg-[#f8faf8]">
      <div className="border-b border-line bg-mist">
        <div className="shell py-8 lg:py-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-brand text-lg font-extrabold text-white shadow-[0_10px_25px_-15px_rgba(15,118,110,.8)]">
                {initials(user.name)}
              </span>
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-brand">
                  Mi cuenta · {user.role}
                </p>
                <h1 className="mt-1 font-display text-[clamp(1.9rem,3.5vw,2.8rem)] font-semibold leading-none tracking-[-0.04em] text-navy">
                  Hola, {firstName}.
                </h1>
                <p className="mt-1.5 text-[10px] text-muted">{user.email}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {user.role === "Administrador" ? (
                <Link href="/admin" className="btn btn-dark h-9 rounded-lg text-[9.5px]">
                  <Icon name="grid" size={13} />
                  Panel de administración
                </Link>
              ) : null}
              <Link
                href="/productos"
                className="btn btn-primary h-9 rounded-lg text-[9.5px]"
              >
                Seguir comprando
                <Icon name="arrow-right" size={13} />
              </Link>
              <LogoutButton />
            </div>
          </div>
        </div>
      </div>

      <div className="shell grid gap-5 py-7 lg:grid-cols-[1fr_280px] lg:py-10">
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              {
                label: "Pedidos realizados",
                value: String(displayedOrders.length),
                icon: "package" as const,
                tone: "bg-brand-soft text-brand",
              },
              {
                label: "Total en compras",
                value: formatPrice(totalSpent),
                icon: "chart" as const,
                tone: "bg-[#eef0fd] text-[#6575db]",
              },
              {
                label: "Puntos Melvin",
                value: Math.round(totalSpent * 10).toLocaleString("es-SV"),
                icon: "gift" as const,
                tone: "bg-[#fff4e6] text-[#c88726]",
              },
              {
                label: "Ahorro estimado",
                value: formatPrice(totalSpent * 0.12),
                icon: "tag" as const,
                tone: "bg-coral-soft text-coral",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-line bg-white p-4"
              >
                <span className={`grid h-8 w-8 place-items-center rounded-xl ${stat.tone}`}>
                  <Icon name={stat.icon} size={15} />
                </span>
                <p className="mt-3 text-lg font-extrabold text-navy">{stat.value}</p>
                <p className="mt-0.5 text-[8.5px] font-semibold text-muted">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <section
            id="mis-pedidos"
            className="overflow-hidden rounded-2xl border border-line bg-white"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-4 sm:px-5">
              <div>
                <h2 className="text-[11.5px] font-extrabold text-navy">
                  Mis pedidos recientes
                </h2>
                <p className="mt-0.5 text-[8.5px] text-muted">
                  Sigue el estado de tus compras.
                </p>
              </div>
              <span className="rounded-full bg-mist px-2.5 py-1 text-[8px] font-bold text-muted">
                {displayedOrders.length} pedidos
              </span>
            </div>
            <div className="divide-y divide-line">
              {displayedOrders.length === 0 ? (
                <div className="flex flex-col items-center gap-2 px-5 py-10 text-center">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-mist text-brand">
                    <Icon name="package" size={20} />
                  </span>
                  <p className="text-[11px] font-extrabold text-navy">
                    Aún no tienes pedidos
                  </p>
                  <p className="max-w-xs text-[8.5px] leading-4 text-muted">
                    Cuando realices tu primera compra, aquí podrás seguir el
                    estado y el historial de tus pedidos.
                  </p>
                  <Link
                    href="/productos"
                    className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-[8.5px] font-extrabold text-white transition hover:bg-brand-dark"
                  >
                    Explorar productos
                    <Icon name="arrow-right" size={11} />
                  </Link>
                </div>
              ) : (
                displayedOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-xl bg-mist text-brand">
                        <Icon name="package" size={16} />
                      </span>
                      <div>
                        <p className="text-[10.5px] font-extrabold text-navy">
                          {order.number}
                        </p>
                        <p className="mt-0.5 text-[8.5px] text-muted">
                          {formatDate(order.date)} · {order.items}{" "}
                          {order.items === 1 ? "producto" : "productos"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 sm:ml-auto">
                      <span
                        className={`rounded-full px-2 py-1 text-[8px] font-bold ${statusStyles[order.status]}`}
                      >
                        {order.status}
                      </span>
                      <span className="text-[11px] font-extrabold text-navy">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="border-t border-line bg-cream/40 px-4 py-3 sm:px-5">
              <p className="flex items-center gap-1.5 text-[8.5px] text-muted">
                <Icon name="help" size={11} className="text-brand" />
                ¿Necesitas ayuda con un pedido?{" "}
                <Link href="/contacto" className="font-bold text-brand">
                  Contáctanos
                </Link>
              </p>
            </div>
          </section>

          {user.role === "Administrador" ? (
            <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-amber-600">
                  <Icon name="alert" size={16} />
                </span>
                <div className="flex-1">
                  <p className="text-[10.5px] font-extrabold text-navy">
                    Hay {lowStock.length}{" "}
                    {lowStock.length === 1 ? "producto" : "productos"} con stock
                    bajo
                  </p>
                  <p className="mt-0.5 text-[9px] text-muted">
                    Revisa las alertas de inventario y programa reposiciones.
                  </p>
                </div>
                <Link
                  href="/admin/inventario"
                  className="text-[9px] font-extrabold text-amber-700 underline-offset-2 hover:underline"
                >
                  Revisar inventario
                </Link>
              </div>
            </section>
          ) : null}
        </div>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-line bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[10.5px] font-extrabold text-navy">
                Datos personales
              </h2>
              <span className="rounded-full bg-mint px-2 py-1 text-[8px] font-bold text-brand">
                Verificado
              </span>
            </div>
            <div className="mt-4 space-y-3">
              {[
                { label: "Nombre", value: user.name },
                { label: "Correo", value: user.email },
                { label: "Tipo de cuenta", value: user.role },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-[8px] font-bold uppercase tracking-wide text-muted">
                    {item.label}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] font-semibold text-navy">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
            <Link
              href="/contacto"
              className="mt-4 flex items-center justify-between border-t border-line pt-3 text-[9px] font-bold text-brand transition hover:text-brand-dark"
            >
              Actualizar mis datos
              <Icon name="arrow-right" size={11} />
            </Link>
          </section>

          <section className="relative overflow-hidden rounded-2xl bg-navy p-5 text-white">
            <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-brand/10" />
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-mint-deep">
              <Icon name="gift" size={16} />
            </span>
            <p className="mt-3 font-display text-2xl font-semibold">
              Beneficio del mes
            </p>
            <p className="mt-1 text-[9px] leading-4 text-white/55">
              Usa tu código en la tienda en línea y obtén 10% en tu próxima
              compra de dermocosmética.
            </p>
            <div className="mt-3 rounded-lg border border-dashed border-white/20 bg-white/5 px-3 py-2 text-center">
              <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-white/40">
                Código
              </p>
              <p className="mt-0.5 text-[12px] font-extrabold text-mint-deep">
                PIEL10
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5">
            <h2 className="text-[10.5px] font-extrabold text-navy">
              Enlaces rápidos
            </h2>
            <div className="mt-3 space-y-1">
              {[
                {
                  label: "Mis pedidos",
                  icon: "package" as const,
                  href: "#mis-pedidos",
                },
                {
                  label: "Mis favoritos",
                  icon: "heart" as const,
                  href: "/productos",
                },
                {
                  label: "Direcciones",
                  icon: "pin" as const,
                  href: "/contacto",
                },
                {
                  label: "Métodos de pago",
                  icon: "credit-card" as const,
                  href: "/contacto",
                },
              ].map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-[9.5px] font-semibold text-navy transition hover:bg-mist hover:text-brand"
                >
                  <Icon name={link.icon} size={14} className="text-muted" />
                  {link.label}
                  <Icon name="chevron-right" size={11} className="ml-auto text-muted" />
                </Link>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
