"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { Icon } from "@/components/ui/icons";
import {
  formatDate,
  formatLongDate,
  formatPrice,
  formatTime,
  initials,
} from "@/lib/format";
import type { Order, OrderStatus, PaymentStatus } from "@/lib/types";

type AdminSalesProps = {
  orders: Order[];
  isDemo: boolean;
};

type SortKey = "recientes" | "mayor" | "menor";

const PAGE_SIZE = 8;

const statuses: OrderStatus[] = ["Pendiente", "Completada"];
const paymentStatuses: PaymentStatus[] = ["Pendiente", "Completado"];

const statusStyles: Record<OrderStatus, string> = {
  Pendiente: "bg-amber-50 text-amber-700",
  Completada: "bg-mint text-brand-deep",
};

const statusDots: Record<OrderStatus, string> = {
  Pendiente: "bg-amber-500",
  Completada: "bg-brand",
};

const paymentStyles: Record<PaymentStatus, string> = {
  Pendiente: "bg-amber-50 text-amber-700",
  Completado: "bg-mint text-brand-deep",
};

const timelineSteps: {
  status: OrderStatus;
  label: string;
  description: string;
}[] = [
  {
    status: "Pendiente",
    label: "Pedido recibido",
    description: "Confirmamos tu orden y reservamos los productos.",
  },
  {
    status: "Completada",
    label: "Pedido completado",
    description: "Pago y entrega confirmados. ¡Gracias por tu compra!",
  },
];

function paymentIcon(payment: string) {
  if (payment.toLowerCase().includes("efectivo")) return "tag" as const;
  if (payment.toLowerCase().includes("transferencia")) {
    return "arrow-right" as const;
  }
  return "credit-card" as const;
}

function PaymentBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${paymentStyles[status]}`}
    >
      <span
        className={`h-1 w-1 rounded-full ${
          status === "Completado" ? "bg-brand" : "bg-amber-500"
        }`}
      />
      {status}
    </span>
  );
}

export function AdminSales({ orders, isDemo }: AdminSalesProps) {
  const router = useRouter();
  const [items, setItems] = useState(orders);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrderStatus | "Todos">("Todos");
  const [sort, setSort] = useState<SortKey>("recientes");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [nextStatus, setNextStatus] = useState<OrderStatus>("Pendiente");
  const [nextPaymentStatus, setNextPaymentStatus] =
    useState<PaymentStatus>("Pendiente");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const selected = items.find((order) => order.id === selectedId) ?? null;

  const openOrder = (order: Order) => {
    setSelectedId(order.id);
    setNextStatus(order.status);
    setNextPaymentStatus(order.paymentStatus);
  };

  useEffect(() => {
    if (!selectedId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedId(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [selectedId]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const counts = useMemo(() => {
    return statuses.reduce<Record<string, number>>(
      (accumulator, current) => {
        accumulator[current] = items.filter(
          (order) => order.status === current,
        ).length;
        return accumulator;
      },
      { Todos: items.length },
    );
  }, [items]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const result = items.filter((order) => {
      const matchesTerm =
        !term ||
        order.customer.toLowerCase().includes(term) ||
        order.email.toLowerCase().includes(term) ||
        order.number.toLowerCase().includes(term);
      const matchesStatus = status === "Todos" || order.status === status;

      return matchesTerm && matchesStatus;
    });

    return result.sort((a, b) => {
      if (sort === "mayor") return b.total - a.total;
      if (sort === "menor") return a.total - b.total;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }, [items, query, status, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const completedOrders = items.filter(
    (order) => order.status === "Completada",
  );
  const revenue = completedOrders.reduce((sum, order) => sum + order.total, 0);
  const average = completedOrders.length ? revenue / completedOrders.length : 0;
  const completed = completedOrders.length;
  const pendingPayments = items.filter(
    (order) => order.paymentStatus === "Pendiente",
  ).length;

  const exportCsv = () => {
    const rows = [
      [
        "Pedido",
        "Cliente",
        "Correo",
        "Fecha",
        "Artículos",
        "Método de pago",
        "Estado del pago",
        "Entrega",
        "Total",
        "Estado",
      ],
      ...filtered.map((order) => [
        order.number,
        order.customer,
        order.email,
        order.date,
        order.items,
        order.paymentMethod,
        order.paymentStatus,
        order.delivery,
        order.total.toFixed(2),
        order.status,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row
          .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
          .join(","),
      )
      .join("\r\n");
    const blob = new Blob([`\uFEFF${csv}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `ventas-san-melvin-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setToast(`${filtered.length} pedidos exportados a CSV.`);
  };

  const saveStatus = async () => {
    if (!selected) return;

    if (isDemo) {
      setItems((current) =>
        current.map((order) =>
          order.id === selected.id
            ? {
                ...order,
                status: nextStatus,
                paymentStatus: nextPaymentStatus,
              }
            : order,
        ),
      );
      setToast(
        `Pedido ${selected.number} actualizado en esta sesión de demostración.`,
      );
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/admin/ventas", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selected.id,
          status: nextStatus,
          paymentStatus: nextPaymentStatus,
        }),
      });
      const data = (await response.json()) as {
        message?: string;
      };

      if (!response.ok) {
        throw new Error(data.message ?? "No se pudo actualizar el pedido.");
      }

      setItems((current) =>
        current.map((order) =>
          order.id === selected.id
            ? {
                ...order,
                status: nextStatus,
                paymentStatus: nextPaymentStatus,
              }
            : order,
        ),
      );
      setToast(
        data.message ??
          `Pedido ${selected.number} actualizado correctamente en Supabase.`,
      );
      router.refresh();
    } catch (error) {
      setToast(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al guardar los cambios.",
      );
    } finally {
      setSaving(false);
    }
  };

  const activeStep = selected
    ? timelineSteps.findIndex((step) => step.status === selected.status)
    : -1;
  const hasChanges =
    selected !== null &&
    (nextStatus !== selected.status ||
      nextPaymentStatus !== selected.paymentStatus);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="eyebrow">Comercio</p>
            {isDemo ? (
              <span className="rounded-full bg-amber-50 px-2 py-1 text-[11px] font-extrabold text-amber-700">
                Datos de demostración
              </span>
            ) : null}
          </div>
          <h1 className="mt-2 font-display text-[clamp(1.65rem,2.8vw,2.15rem)] font-semibold leading-tight tracking-[-0.04em] text-navy">
            Ventas
          </h1>
          <p className="mt-1 max-w-lg text-[13.5px] leading-5 text-muted">
            Revisa todos los pedidos, su estado y la información de pago.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3 text-[12px] font-bold text-navy transition hover:text-brand"
          >
            <Icon name="download" size={13} />
            Exportar reporte
          </button>
          <LinkButton />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {
            label: "Ingresos confirmados",
            value: formatPrice(revenue),
            helper: `${completed} pedidos completados`,
            icon: "chart" as const,
            tone: "bg-brand-soft text-brand",
          },
          {
            label: "Pedidos totales",
            value: String(items.length),
            helper: `${counts.Pendiente ?? 0} pendientes`,
            icon: "bag" as const,
            tone: "bg-[#eef0fd] text-[#6575db]",
          },
          {
            label: "Ticket promedio",
            value: formatPrice(average),
            helper: "por pedido completado",
            icon: "credit-card" as const,
            tone: "bg-amber-50 text-amber-700",
          },
          {
            label: "Pedidos completados",
            value: String(completed),
            helper: `${pendingPayments} pagos pendientes`,
            icon: "check-circle" as const,
            tone: "bg-mint text-brand-deep",
          },
        ].map((card) => (
          <article
            key={card.label}
            className="rounded-2xl bg-white p-3.5 shadow-[0_2px_10px_rgba(11,47,74,0.025)] sm:p-4"
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${card.tone}`}
              >
                <Icon name={card.icon} size={15} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
                  {card.label}
                </p>
                <p className="mt-0.5 text-[19px] font-extrabold leading-tight tracking-tight text-navy">
                  {card.value}
                </p>
              </div>
            </div>
            <p className="mt-2 border-t border-line/60 pt-2 text-[10.5px] text-muted">
              {card.helper}
            </p>
          </article>
        ))}
      </div>

      <section className="rounded-2xl bg-white shadow-[0_2px_10px_rgba(11,47,74,0.025)]">
        <div className="flex flex-col gap-3 p-3.5 sm:p-4">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex gap-1 overflow-x-auto rounded-full bg-[#f3f7f7] p-1 no-scrollbar">
              {(["Todos", ...statuses] as (OrderStatus | "Todos")[]).map(
                (filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => {
                      setStatus(filter);
                      setPage(1);
                    }}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11.5px] font-bold transition ${
                      status === filter
                        ? "bg-white text-navy shadow-sm"
                        : "text-muted hover:text-navy"
                    }`}
                  >
                    {filter}
                    <span
                      className={`rounded-full px-1.5 text-[10px] ${
                        status === filter
                          ? "bg-brand-soft text-brand"
                          : "bg-white/70 text-muted"
                      }`}
                    >
                      {counts[filter] ?? 0}
                    </span>
                  </button>
                ),
              )}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label className="relative block">
                <span className="sr-only">Buscar pedido</span>
                <Icon
                  name="search"
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted/70"
                />
                <input
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Buscar pedido o cliente..."
                  className="h-9 w-full rounded-lg bg-[#fafcfb] pl-9 pr-3 text-[12px] font-medium text-navy outline-none transition placeholder:text-muted/60 focus:bg-white focus:ring-4 focus:ring-brand/5 sm:w-[210px]"
                />
              </label>
              <select
                value={sort}
                onChange={(event) => {
                  setSort(event.target.value as SortKey);
                  setPage(1);
                }}
                aria-label="Ordenar ventas"
                className="h-9 rounded-lg bg-[#fafcfb] px-2.5 text-[12px] font-semibold text-navy outline-none transition focus:bg-white"
              >
                <option value="recientes">Más recientes</option>
                <option value="mayor">Mayor total</option>
                <option value="menor">Menor total</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl">
            <table className="w-full min-w-[920px] border-collapse text-left">
              <thead>
                <tr className="bg-[#fafcfb] text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-muted">
                  <th className="px-4 py-2.5">Pedido</th>
                  <th className="px-3 py-2.5">Cliente</th>
                  <th className="px-3 py-2.5">Fecha</th>
                  <th className="px-3 py-2.5">Pago</th>
                  <th className="px-3 py-2.5">Entrega</th>
                  <th className="px-3 py-2.5">Total</th>
                  <th className="px-3 py-2.5">Estado</th>
                  <th className="px-4 py-2.5 text-right">Ver</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {pageItems.map((order) => (
                  <tr
                    key={order.id}
                    className="group cursor-pointer transition hover:bg-[#fafcfb]"
                    onClick={() => openOrder(order)}
                  >
                    <td className="px-4 py-2.5">
                      <span className="text-[12px] font-extrabold text-brand">
                        {order.number}
                      </span>
                      <p className="mt-0.5 text-[10px] text-muted">
                        {order.items} artículo{order.items === 1 ? "" : "s"}
                      </p>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-soft text-[10px] font-extrabold text-brand">
                          {initials(order.customer)}
                        </span>
                        <div className="min-w-0">
                          <p className="max-w-[145px] truncate text-[12px] font-bold text-navy">
                            {order.customer}
                          </p>
                          <p className="max-w-[145px] truncate text-[10px] text-muted">
                            {order.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <p className="text-[11.5px] font-semibold text-navy/70">
                        {formatDate(order.date)}
                      </p>
                      <p className="mt-0.5 text-[10px] text-muted">
                        {formatTime(order.date)}
                      </p>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-navy/70">
                        <Icon
                          name={paymentIcon(order.paymentMethod)}
                          size={11}
                          className="text-muted"
                        />
                        {order.paymentMethod}
                      </span>
                      <div className="mt-1">
                        <PaymentBadge status={order.paymentStatus} />
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-navy/70">
                        <Icon name="truck" size={11} className="text-muted" />
                        Domicilio
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="text-[12px] font-extrabold text-navy">
                        {formatPrice(order.total)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-extrabold ${statusStyles[order.status]}`}
                      >
                        <span
                          className={`h-1 w-1 rounded-full ${statusDots[order.status]}`}
                        />
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          openOrder(order);
                        }}
                        className="grid h-7 w-7 place-items-center rounded-lg text-muted transition hover:bg-brand-soft hover:text-brand"
                        aria-label={`Ver detalle de ${order.number}`}
                      >
                        <Icon name="eye" size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {pageItems.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-mist text-muted">
                  <Icon name="search" size={18} />
                </span>
                <p className="text-[13px] font-extrabold text-navy">
                  No encontramos pedidos
                </p>
                <p className="max-w-xs text-[11.5px] leading-4 text-muted">
                  Ajusta la búsqueda o el estado seleccionado para ver otros
                  resultados.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setStatus("Todos");
                    setPage(1);
                  }}
                  className="mt-1 rounded-lg bg-brand px-3 py-1.5 text-[11px] font-extrabold text-white"
                >
                  Limpiar filtros
                </button>
              </div>
            ) : null}
          </div>

          <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
            <p className="text-[11px] text-muted">
              Mostrando{" "}
              <span className="font-bold text-navy">
                {filtered.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0}–
                {Math.min(currentPage * PAGE_SIZE, filtered.length)}
              </span>{" "}
              de <span className="font-bold text-navy">{filtered.length}</span>{" "}
              pedidos
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={currentPage <= 1}
                className="grid h-7 w-7 place-items-center rounded-lg bg-white text-navy transition hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Página anterior"
              >
                <Icon name="chevron-left" size={12} />
              </button>
              <span className="px-2 text-[11px] font-bold text-navy">
                {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={currentPage >= totalPages}
                className="grid h-7 w-7 place-items-center rounded-lg bg-white text-navy transition hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Página siguiente"
              >
                <Icon name="chevron-right" size={12} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {selected ? (
        <div className="fixed inset-0 z-[80]">
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="absolute inset-0 bg-navy/45 backdrop-blur-[2px]"
            aria-label="Cerrar detalle del pedido"
          />
          <aside className="absolute right-0 top-0 flex h-full w-full max-w-[430px] animate-drawer flex-col overflow-y-auto bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-line bg-white/95 px-5 py-4 backdrop-blur">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-brand">
                  Detalle del pedido
                </p>
                <h2 className="mt-1 text-lg font-extrabold tracking-tight text-navy">
                  {selected.number}
                </h2>
                <p className="mt-0.5 text-[11px] capitalize text-muted">
                  {formatLongDate(selected.date)} · {formatTime(selected.date)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-mist hover:text-navy"
                aria-label="Cerrar"
              >
                <Icon name="close" size={15} />
              </button>
            </div>

            <div className="flex-1 space-y-4 px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#fafcfb] p-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-extrabold ${statusStyles[selected.status]}`}
                  >
                    <span
                      className={`h-1 w-1 rounded-full ${statusDots[selected.status]}`}
                    />
                    {selected.status}
                  </span>
                  <PaymentBadge status={selected.paymentStatus} />
                </div>
                <span className="text-[11px] font-semibold text-muted">
                  {selected.items} artículo{selected.items === 1 ? "" : "s"}
                </span>
              </div>

              <div>
                <h3 className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-muted">
                  Cliente
                </h3>
                <div className="mt-2 flex items-center gap-2.5 rounded-xl bg-[#fafcfb] p-3">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-soft text-[12px] font-extrabold text-brand">
                    {initials(selected.customer)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-extrabold text-navy">
                      {selected.customer}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-muted">
                      {selected.email}
                    </p>
                  </div>
                  <a
                    href={`mailto:${selected.email}`}
                    className="ml-auto grid h-7 w-7 place-items-center rounded-lg bg-mist text-navy transition hover:bg-brand-soft hover:text-brand"
                    aria-label={`Enviar correo a ${selected.customer}`}
                  >
                    <Icon name="mail" size={12} />
                  </a>
                </div>
              </div>

              <div>
                <h3 className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-muted">
                  Seguimiento
                </h3>
                <ol className="mt-2 space-y-0">
                  {timelineSteps.map((step, index) => {
                    const complete = index <= activeStep;
                    const current = index === activeStep;
                    return (
                      <li key={step.status} className="flex gap-2.5">
                        <div className="flex flex-col items-center">
                          <span
                            className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                              complete
                                ? "bg-brand text-white"
                                : "bg-mist text-muted/40"
                            }`}
                          >
                            {complete ? (
                              <Icon name="check" size={10} />
                            ) : (
                              <span className="h-1 w-1 rounded-full bg-current" />
                            )}
                          </span>
                          {index < timelineSteps.length - 1 ? (
                            <span
                              className={`my-0.5 w-px flex-1 ${
                                index < activeStep ? "bg-brand/40" : "bg-line"
                              }`}
                            />
                          ) : null}
                        </div>
                        <div className="pb-3">
                          <p
                            className={`text-[12px] font-extrabold ${
                              current ? "text-brand" : "text-navy"
                            }`}
                          >
                            {step.label}
                          </p>
                          <p className="mt-0.5 text-[10.5px] leading-4 text-muted">
                            {step.description}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div>
                <h3 className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-muted">
                  Entrega y pago
                </h3>
                <div className="mt-2 space-y-2 rounded-xl bg-[#fafcfb] p-3">
                  <div className="flex items-start gap-2">
                    <Icon
                      name="truck"
                      size={13}
                      className="mt-0.5 text-brand"
                    />
                    <div>
                      <p className="text-[11.5px] font-bold text-navy">
                        Envío a domicilio
                      </p>
                      <p className="mt-0.5 text-[10.5px] leading-4 text-muted">
                        {selected.delivery}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 border-t border-line/60 pt-2">
                    <Icon
                      name={paymentIcon(selected.paymentMethod)}
                      size={13}
                      className="mt-0.5 text-brand"
                    />
                    <div>
                      <p className="text-[11.5px] font-bold text-navy">
                        {selected.paymentMethod}
                      </p>
                      <div className="mt-1">
                        <PaymentBadge status={selected.paymentStatus} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {selected.lines.length ? (
                <div>
                  <h3 className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-muted">
                    Productos
                  </h3>
                  <div className="mt-2 space-y-2 rounded-xl bg-[#fafcfb] p-3">
                    {selected.lines.map((line, index) => (
                      <div
                        key={`${line.productId}-${index}`}
                        className="flex items-start justify-between gap-3 text-[11.5px]"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-bold text-navy">
                            {line.productName}
                          </p>
                          <p className="mt-0.5 text-[10.5px] text-muted">
                            {line.category} · {line.quantity} u.
                          </p>
                        </div>
                        <span className="shrink-0 font-extrabold text-navy">
                          {formatPrice(
                            line.subtotal ||
                              selected.total /
                                Math.max(selected.lines.length, 1),
                          )}
                        </span>
                      </div>
                    ))}
                    <div className="flex items-center justify-between border-t border-line/80 pt-2 text-[12px]">
                      <span className="font-extrabold text-navy">Total</span>
                      <span className="font-extrabold text-brand">
                        {formatPrice(selected.total)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-xl bg-[#fafcfb] p-3">
                  <span className="text-[12px] font-extrabold text-navy">
                    Total del pedido
                  </span>
                  <span className="text-[14px] font-extrabold text-brand">
                    {formatPrice(selected.total)}
                  </span>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 space-y-2 border-t border-line bg-white/95 px-5 py-4 backdrop-blur">
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wider text-muted">
                    Estado del pedido
                  </span>
                  <select
                    value={nextStatus}
                    onChange={(event) =>
                      setNextStatus(event.target.value as OrderStatus)
                    }
                    className="field !min-h-9 !rounded-lg !py-2 !text-[13px]"
                  >
                    {statuses.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wider text-muted">
                    Estado del pago
                  </span>
                  <select
                    value={nextPaymentStatus}
                    onChange={(event) =>
                      setNextPaymentStatus(
                        event.target.value as PaymentStatus,
                      )
                    }
                    className="field !min-h-9 !rounded-lg !py-2 !text-[13px]"
                  >
                    {paymentStatuses.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <button
                type="button"
                onClick={saveStatus}
                disabled={!hasChanges || saving}
                className="btn btn-primary h-9 !min-h-0 w-full !rounded-xl !text-[12px]"
              >
                <Icon name="check" size={12} />
                {saving ? "Guardando en Supabase..." : "Guardar cambios"}
              </button>
              <p className="text-center text-[10px] leading-4 text-muted">
                {isDemo
                  ? "Modo demo: los cambios se mantienen solo en esta sesión."
                  : "Se actualizan el pedido y el pago en Supabase."}
              </p>
            </div>
          </aside>
        </div>
      ) : null}

      {toast ? (
        <div className="fixed bottom-5 right-5 z-[90] flex max-w-[340px] animate-toast items-start gap-2.5 rounded-2xl bg-navy px-4 py-3 text-white shadow-[0_20px_50px_-20px_rgba(11,47,74,.7)]">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-mint text-brand-deep">
            <Icon name="check" size={12} />
          </span>
          <p className="text-[12px] font-semibold leading-4">{toast}</p>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-1 text-white/50 hover:text-white"
            aria-label="Cerrar notificación"
          >
            <Icon name="close" size={12} />
          </button>
        </div>
      ) : null}
    </div>
  );
}

function LinkButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-navy px-3.5 text-[12px] font-extrabold text-white shadow-[0_10px_20px_-12px_rgba(11,47,74,.6)] transition hover:bg-navy-deep"
    >
      <Icon name="download" size={13} />
      Imprimir resumen
    </button>
  );
}
