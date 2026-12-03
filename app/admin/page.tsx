import Image from "next/image";
import Link from "next/link";

import { SalesChart } from "@/components/admin/sales-chart";
import { Icon, type IconName } from "@/components/ui/icons";
import { getSession } from "@/lib/auth";
import { getAdminOverview } from "@/lib/catalog";
import { buildDashboard, dashboardChanges } from "@/lib/dashboard";
import { formatDate, formatLongDate, formatPrice, initials } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

export const metadata = {
  title: "Panel de control",
};

const statusStyles: Record<OrderStatus, string> = {
  Pendiente: "bg-amber-50 text-amber-700",
  Completada: "bg-mint text-brand-deep",
};

const statusDots: Record<OrderStatus, string> = {
  Pendiente: "bg-amber-500",
  Completada: "bg-brand",
};

const metricStyles: Record<
  string,
  { tile: string; line: string; icon: IconName }
> = {
  teal: { tile: "bg-brand-soft text-brand", line: "#0f766e", icon: "chart" },
  violet: {
    tile: "bg-[#eef0fd] text-[#6575db]",
    line: "#7d8cf8",
    icon: "bag",
  },
  amber: {
    tile: "bg-amber-50 text-amber-600",
    line: "#f1b84b",
    icon: "credit-card",
  },
  coral: { tile: "bg-coral-soft text-coral", line: "#ee5f7a", icon: "alert" },
};

function Sparkline({ values, color }: { values: number[]; color: string }) {
  if (!values.length) return null;

  const max = Math.max(...values);
  const min = Math.min(...values);
  const points = values
    .map((value, index) => {
      const x = (index / Math.max(values.length - 1, 1)) * 82;
      const y = 26 - ((value - min) / Math.max(max - min, 1)) * 21;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  const last = points.split(" ").at(-1)?.split(",") ?? ["82", "5"];

  return (
    <svg viewBox="0 0 86 30" className="h-7 w-[76px]" aria-hidden="true">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.75"
      />
      <circle cx={last[0]} cy={last[1]} r="2.2" fill={color} />
    </svg>
  );
}

function percentage(value: number) {
  return `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`;
}

export default async function AdminDashboardPage() {
  const [overview, session] = await Promise.all([
    getAdminOverview(),
    getSession(),
  ]);
  const { products, orders, lowStock, stockAlerts, isDemo } = overview;
  const data = buildDashboard(orders);
  const changes = dashboardChanges(data);

  const pending = data.pendingOrders.length;
  const inventoryValue = products.reduce(
    (sum, product) => sum + product.price * product.stock,
    0,
  );
  const bestSellers = [...products]
    .filter((product) => product.reviewCount > 0)
    .sort((a, b) => b.reviewCount - a.reviewCount)
    .slice(0, 4);

  const alertSparkline = Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - 6 + index);
    const next = new Date(day);
    next.setDate(next.getDate() + 1);
    return stockAlerts.filter((alert) => {
      const date = new Date(alert.date);
      return date >= day && date < next;
    }).length;
  });

  const metrics: {
    label: string;
    value: string;
    change: string;
    positive: boolean;
    helper: string;
    tone: string;
    sparkline: number[];
  }[] = [
    {
      label: "Ventas de la semana",
      value: formatPrice(data.weeklyRevenue),
      change: percentage(changes.revenue),
      positive: changes.revenue >= 0,
      helper: `${data.weeklyOrders} pedidos completados`,
      tone: "teal",
      sparkline: data.weeklySparkline,
    },
    {
      label: "Pedidos completados",
      value: String(data.completedOrders.length),
      change: percentage(changes.orders),
      positive: changes.orders >= 0,
      helper: `${pending} pedidos pendientes`,
      tone: "violet",
      sparkline: data.orderSparkline,
    },
    {
      label: "Ticket promedio",
      value: formatPrice(data.averageTicket),
      change: percentage(changes.ticket),
      positive: changes.ticket >= 0,
      helper: "por pedido completado",
      tone: "amber",
      sparkline: data.ticketSparkline,
    },
    {
      label: "Alertas de stock",
      value: String(stockAlerts.length),
      change: stockAlerts.length ? "Activas" : "Al día",
      positive: stockAlerts.length === 0,
      helper: `${lowStock.length} bajo mínimo · Inventario ${formatPrice(
        inventoryValue,
      )}`,
      tone: "coral",
      sparkline: alertSparkline,
    },
  ];

  const categoryTotal = data.categorySales.reduce(
    (sum, category) => sum + category.amount,
    0,
  );
  const donutStops = data.categorySales.reduce<{
    stops: string[];
    cursor: number;
  }>(
    (state, category) => {
      const start = state.cursor;
      const share = categoryTotal ? (category.amount / categoryTotal) * 100 : 0;
      state.cursor += share;
      state.stops.push(`${category.color} ${start}% ${state.cursor}%`);
      return state;
    },
    { stops: [], cursor: 0 },
  ).stops;
  const leadingCategory = data.categorySales[0];

  const firstName = session?.name.split(" ")[0] ?? "Julio";
  const salvadorHour =
    Number(
      new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        hour12: false,
        timeZone: "America/El_Salvador",
      }).format(new Date()),
    ) % 24;
  const greeting =
    salvadorHour < 12
      ? "Buenos días"
      : salvadorHour < 19
        ? "Buenas tardes"
        : "Buenas noches";

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="eyebrow">Resumen general</p>
            {isDemo ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-[11px] font-extrabold text-amber-700">
                <Icon name="info" size={9} />
                Datos de demostración
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-mint px-2 py-1 text-[11px] font-extrabold text-brand-deep">
                <span className="h-1 w-1 rounded-full bg-brand" />
                Datos en vivo desde Supabase
              </span>
            )}
          </div>
          <h1 className="mt-2 font-display text-[clamp(1.65rem,2.8vw,2.15rem)] font-semibold leading-tight tracking-[-0.04em] text-navy">
            {greeting}, {firstName}
            <span className="ml-1.5 inline-block origin-bottom-right animate-float text-[1.4rem]">
              👋
            </span>
          </h1>
          <p className="mt-1 max-w-lg text-[13.5px] leading-5 text-muted">
            Este es el pulso de tu farmacia hoy. Revisa tus ventas, pedidos y
            alertas de inventario en un solo lugar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3 text-[12px] font-bold capitalize text-navy">
            <Icon name="calendar" size={13} className="text-brand" />
            {formatLongDate(new Date())}
          </span>
          <Link
            href="/admin/ventas"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3 text-[12px] font-bold text-navy transition hover:text-brand"
          >
            <Icon name="download" size={13} />
            Reporte de ventas
          </Link>
          <Link
            href="/admin/productos"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-3.5 text-[12px] font-extrabold text-white shadow-[0_10px_20px_-12px_rgba(15,118,110,.7)] transition hover:bg-brand-dark"
          >
            <Icon name="plus" size={13} />
            Gestionar catálogo
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {metrics.map((metric) => {
          const style = metricStyles[metric.tone];
          return (
            <article
              key={metric.label}
              className="group rounded-2xl bg-white p-3.5 shadow-[0_2px_10px_rgba(11,47,74,0.025)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_35px_-24px_rgba(11,47,74,.4)] sm:p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`grid h-8 w-8 place-items-center rounded-xl ${style.tile}`}
                >
                  <Icon name={style.icon} size={15} />
                </span>
                <span
                  className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-1 text-[11px] font-extrabold ${
                    metric.positive
                      ? "bg-mint text-brand-deep"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  <Icon
                    name={metric.positive ? "trending-up" : "trending-down"}
                    size={9}
                  />
                  {metric.change}
                </span>
              </div>
              <p className="mt-3 text-[12px] font-bold uppercase tracking-[0.08em] text-muted">
                {metric.label}
              </p>
              <p className="mt-1 text-[22px] font-extrabold leading-none tracking-tight text-navy sm:text-[24px]">
                {metric.value}
              </p>
              <div className="mt-3 flex items-end justify-between gap-2 border-t border-line/60 pt-2.5">
                <p className="min-w-0 text-[10.5px] leading-3 text-muted">
                  {metric.helper}
                </p>
                <Sparkline values={metric.sparkline} color={style.line} />
              </div>
            </article>
          );
        })}
      </div>

      <div className="grid gap-3 xl:grid-cols-[1.65fr_1fr]">
        <SalesChart series={data.series} />

        <article className="flex flex-col rounded-2xl bg-white p-4 shadow-[0_2px_10px_rgba(11,47,74,0.025)] sm:p-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-[16px] font-extrabold text-navy">
                Ventas por categoría
              </h2>
              <p className="mt-1 text-[12px] text-muted">
                Pedidos completados en Supabase
              </p>
            </div>
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#f3f7f7] text-muted">
              <Icon name="tag" size={13} />
            </span>
          </div>

          <div className="mt-4 flex items-center justify-center gap-5">
            <div className="relative h-[122px] w-[122px] shrink-0">
              <div
                className="h-full w-full rounded-full"
                style={{
                  background: donutStops.length
                    ? `conic-gradient(${donutStops.join(", ")})`
                    : "#eef2f0",
                }}
              />
              <div className="absolute inset-[13px] grid place-items-center rounded-full bg-white">
                <div className="text-center">
                  <p className="text-[19px] font-extrabold leading-none text-navy">
                    {data.completedOrders.length}
                  </p>
                  <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted">
                    pedidos
                  </p>
                </div>
              </div>
            </div>
            <div className="min-w-0 flex-1 space-y-2.5">
              {data.categorySales.length ? (
                data.categorySales.map((category) => (
                  <div
                    key={category.name}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      <span className="truncate text-[11.5px] font-semibold text-navy/75">
                        {category.name}
                      </span>
                    </span>
                    <span className="text-[11.5px] font-extrabold text-navy">
                      {category.value}%
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-[11.5px] leading-4 text-muted">
                  Aún no hay ventas completadas para distribuir por categoría.
                </p>
              )}
            </div>
          </div>

          <div className="mt-auto flex items-center gap-2.5 rounded-xl bg-[#f8faf9] p-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-mint text-brand">
              <Icon name="trending-up" size={14} />
            </span>
            <div>
              <p className="text-[11.5px] font-extrabold text-navy">
                {leadingCategory
                  ? `${leadingCategory.name} lidera las ventas`
                  : "Sin ventas completadas todavía"}
              </p>
              <p className="mt-0.5 text-[10.5px] leading-3 text-muted">
                {leadingCategory
                  ? `${leadingCategory.value}% del total vendido.`
                  : "Los pedidos completados aparecerán aquí."}
              </p>
            </div>
          </div>
        </article>
      </div>

      <div className="grid gap-3 xl:grid-cols-[1.65fr_1fr]">
        <article className="min-w-0 rounded-2xl bg-white shadow-[0_2px_10px_rgba(11,47,74,0.025)]">
          <div className="flex items-center justify-between gap-3 px-4 pb-3 pt-4 sm:px-5">
            <div>
              <h2 className="text-[16px] font-extrabold text-navy">
                Pedidos recientes
              </h2>
              <p className="mt-1 text-[12px] text-muted">
                Últimos movimientos de la tienda en línea.
              </p>
            </div>
            <Link
              href="/admin/ventas"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#fafcfb] px-2.5 py-1.5 text-[11.5px] font-bold text-navy transition hover:text-brand"
            >
              Ver todos
              <Icon name="arrow-right" size={10} />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left">
              <thead>
                <tr className="bg-[#fafcfb] text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-muted">
                  <th className="px-4 py-2.5 sm:px-5">Pedido</th>
                  <th className="px-3 py-2.5">Cliente</th>
                  <th className="px-3 py-2.5">Fecha</th>
                  <th className="px-3 py-2.5">Total</th>
                  <th className="px-4 py-2.5 text-right sm:px-5">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {orders.slice(0, 6).map((order) => (
                  <tr
                    key={order.id}
                    className="group transition hover:bg-[#fafcfb]"
                  >
                    <td className="px-4 py-3 sm:px-5">
                      <span className="text-[12px] font-extrabold text-brand">
                        {order.number}
                      </span>
                      <p className="mt-0.5 text-[10.5px] text-muted">
                        {order.items} artículo{order.items === 1 ? "" : "s"}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-soft text-[10.5px] font-extrabold text-brand">
                          {initials(order.customer)}
                        </span>
                        <div className="min-w-0">
                          <p className="max-w-[135px] truncate text-[12px] font-bold text-navy">
                            {order.customer}
                          </p>
                          <p className="max-w-[135px] truncate text-[10px] text-muted">
                            {order.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <p className="text-[11.5px] font-semibold text-navy/70">
                        {formatDate(order.date)}
                      </p>
                      <p className="mt-0.5 text-[10px] text-muted">
                        {order.paymentMethod} · {order.paymentStatus}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      <span className="text-[12px] font-extrabold text-navy">
                        {formatPrice(order.total)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right sm:px-5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10.5px] font-extrabold ${statusStyles[order.status]}`}
                      >
                        <span
                          className={`h-1 w-1 rounded-full ${statusDots[order.status]}`}
                        />
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#fafcfb] px-4 py-3 sm:px-5">
            <p className="text-[11px] text-muted">
              Mostrando {Math.min(6, orders.length)} de {orders.length} pedidos
              recientes
            </p>
            <Link
              href="/admin/ventas"
              className="inline-flex items-center gap-1 text-[11px] font-extrabold text-brand hover:text-brand-dark"
            >
              Gestionar pedidos
              <Icon name="chevron-right" size={9} />
            </Link>
          </div>
        </article>

        <div className="space-y-3">
          <article className="rounded-2xl bg-white p-4 shadow-[0_2px_10px_rgba(11,47,74,0.025)] sm:p-5">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-[16px] font-extrabold text-navy">
                  Alertas de inventario
                </h2>
                <p className="mt-1 text-[12px] text-muted">
                  Registros pendientes en Supabase.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-coral-soft px-2 py-1 text-[11px] font-extrabold text-coral">
                <Icon name="alert" size={9} />
                {stockAlerts.length}
              </span>
            </div>

            <div className="mt-3 divide-y divide-line/60">
              {stockAlerts.length ? (
                stockAlerts.slice(0, 4).map((alert) => {
                  const ratio = Math.min(
                    100,
                    Math.round(
                      (alert.currentStock / Math.max(alert.minStock, 1)) * 100,
                    ),
                  );
                  return (
                    <div key={alert.id} className="flex gap-2.5 py-3">
                      <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-sand">
                        <Image
                          src={alert.productImage}
                          alt=""
                          fill
                          sizes="36px"
                          className="object-cover"
                        />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-[12px] font-bold text-navy">
                          {alert.productName}
                        </p>
                        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-[#eef2f0]">
                          <div
                            className={`h-full rounded-full ${
                              alert.currentStock <= 0
                                ? "bg-coral"
                                : ratio < 60
                                  ? "bg-coral/80"
                                  : "bg-amber-400"
                            }`}
                            style={{ width: `${Math.max(ratio, 6)}%` }}
                          />
                        </div>
                        <div className="mt-1 flex items-center justify-between gap-2">
                          <span className="text-[10px] text-muted">
                            Alerta: {alert.alertStock} u. · Mín.{" "}
                            {alert.minStock} u.
                          </span>
                          <span
                            className={`text-[10.5px] font-extrabold ${
                              alert.currentStock <= alert.minStock
                                ? "text-coral"
                                : "text-amber-700"
                            }`}
                          >
                            {alert.currentStock} actuales
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="flex flex-col items-center px-3 py-8 text-center">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-mint text-brand">
                    <Icon name="check-circle" size={18} />
                  </span>
                  <p className="mt-2 text-[12.5px] font-extrabold text-navy">
                    Sin alertas pendientes
                  </p>
                  <p className="mt-1 max-w-[190px] text-[11px] leading-4 text-muted">
                    Todas las alertas de stock están atendidas.
                  </p>
                </div>
              )}
            </div>

            <Link
              href="/admin/inventario"
              className="mt-1 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#fafcfb] py-2.5 text-[11.5px] font-extrabold text-navy transition hover:bg-brand-soft hover:text-brand"
            >
              <Icon name="boxes" size={12} />
              Gestionar inventario
            </Link>
          </article>

          <article className="rounded-2xl bg-white p-4 shadow-[0_2px_10px_rgba(11,47,74,0.025)] sm:p-5">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-[16px] font-extrabold text-navy">
                  Productos mejor valorados
                </h2>
                <p className="mt-1 text-[12px] text-muted">
                  Según las reseñas de clientes registrados.
                </p>
              </div>
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-amber-50 text-amber-600">
                <Icon name="award" size={13} />
              </span>
            </div>

            <div className="mt-2 divide-y divide-line/60">
              {bestSellers.length > 0 ? (
                bestSellers.map((product, index) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-2.5 py-2.5"
                  >
                    <span className="w-3 shrink-0 text-center text-[12px] font-extrabold text-muted/60">
                      {index + 1}
                    </span>
                    <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-sand">
                      <Image
                        src={product.image}
                        alt=""
                        fill
                        sizes="32px"
                        className="object-cover"
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-[11.5px] font-bold text-navy">
                        {product.name}
                      </p>
                      <p className="mt-0.5 text-[10px] text-muted">
                        {product.reviewCount}{" "}
                        {product.reviewCount === 1 ? "reseña" : "reseñas"} ·{" "}
                        {product.category}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11.5px] font-extrabold text-brand">
                      {formatPrice(product.price)}
                    </span>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center px-3 py-8 text-center">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-mist text-muted">
                    <Icon name="star" size={18} />
                  </span>
                  <p className="mt-2 text-[12.5px] font-extrabold text-navy">
                    Aún no hay reseñas
                  </p>
                  <p className="mt-1 max-w-[190px] text-[11px] leading-4 text-muted">
                    Las opiniones de clientes registrados aparecerán aquí.
                  </p>
                </div>
              )}
            </div>

            <Link
              href="/admin/productos"
              className="mt-1 flex items-center justify-center gap-1 text-[11px] font-extrabold text-brand transition hover:text-brand-dark"
            >
              Ver todo el catálogo
              <Icon name="arrow-right" size={10} />
            </Link>
          </article>
        </div>
      </div>
    </div>
  );
}
