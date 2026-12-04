"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";

import { Icon } from "@/components/ui/icons";
import { formatPrice } from "@/lib/format";
import type { Product, StockAlert } from "@/lib/types";

type AdminInventoryProps = {
  products: Product[];
  stockAlerts: StockAlert[];
  isDemo: boolean;
};

type FilterKey = "todos" | "bajo" | "agotado" | "saludable";

const filters: { key: FilterKey; label: string }[] = [
  { key: "todos", label: "Todo el inventario" },
  { key: "bajo", label: "Stock bajo" },
  { key: "agotado", label: "Agotados" },
  { key: "saludable", label: "Nivel óptimo" },
];

function stateFor(product: Product) {
  if (product.stock <= 0) {
    return {
      label: "Agotado",
      className: "bg-coral-soft text-coral",
      dot: "bg-coral",
      bar: "bg-coral",
    };
  }
  if (product.stock <= product.minStock) {
    return {
      label: "Stock bajo",
      className: "bg-amber-50 text-amber-700",
      dot: "bg-amber-500",
      bar: "bg-amber-400",
    };
  }
  return {
    label: "Nivel óptimo",
    className: "bg-mint text-brand-deep",
    dot: "bg-brand",
    bar: "bg-brand/70",
  };
}

export function AdminInventory({
  products,
  stockAlerts,
  isDemo,
}: AdminInventoryProps) {
  const router = useRouter();
  const [items, setItems] = useState(products);
  const [alerts, setAlerts] = useState(stockAlerts);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterKey>("todos");
  const [category, setCategory] = useState("todas");
  const [restockId, setRestockId] = useState<number | null>(null);
  const [quantity, setQuantity] = useState("20");
  const [saving, setSaving] = useState(false);
  const [resolving, setResolving] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const selected = items.find((product) => product.id === restockId) ?? null;

  useEffect(() => {
    if (!restockId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setRestockId(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [restockId]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timeout);
  }, [toast]);



  const categories = useMemo(
    () => Array.from(new Set(items.map((product) => product.category))),
    [items],
  );

  const lowStock = items.filter(
    (product) => product.stock > 0 && product.stock <= product.minStock,
  );
  const outOfStock = items.filter((product) => product.stock <= 0);
  const healthy = items.length - lowStock.length - outOfStock.length;
  const units = items.reduce((sum, product) => sum + product.stock, 0);
  const inventoryValue = items.reduce(
    (sum, product) => sum + product.stock * product.price,
    0,
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return items
      .filter((product) => {
        const matchesTerm =
          !term ||
          product.name.toLowerCase().includes(term) ||
          product.category.toLowerCase().includes(term);
        const matchesCategory =
          category === "todas" || product.category === category;
        const matchesFilter =
          filter === "todos" ||
          (filter === "bajo" &&
            product.stock > 0 &&
            product.stock <= product.minStock) ||
          (filter === "agotado" && product.stock <= 0) ||
          (filter === "saludable" && product.stock > product.minStock);
        return matchesTerm && matchesCategory && matchesFilter;
      })
      .sort((a, b) => {
        const aState = a.stock <= 0 ? 0 : a.stock <= a.minStock ? 1 : 2;
        const bState = b.stock <= 0 ? 0 : b.stock <= b.minStock ? 1 : 2;
        if (aState !== bState) return aState - bState;
        return a.stock - b.stock;
      });
  }, [items, query, category, filter]);

  const healthyPct = Math.round((healthy / Math.max(items.length, 1)) * 100);
  const lowPct = Math.round((lowStock.length / Math.max(items.length, 1)) * 100);
  const outPct = Math.max(0, 100 - healthyPct - lowPct);

  const categorySummary = categories
    .map((name) => {
      const categoryProducts = items.filter(
        (product) => product.category === name,
      );
      return {
        name,
        units: categoryProducts.reduce((sum, product) => sum + product.stock, 0),
        products: categoryProducts.length,
        alerts: categoryProducts.filter(
          (product) => product.stock <= product.minStock,
        ).length,
      };
    })
    .sort((a, b) => b.units - a.units);

  const maxCategoryUnits = Math.max(
    ...categorySummary.map((categoryItem) => categoryItem.units),
    1,
  );

  const exportCsv = () => {
    const rows = [
      [
        "Producto",
        "Categoría",
        "Existencia",
        "Stock mínimo",
        "Estado",
        "Valor",
      ],
      ...filtered.map((product) => [
        product.name,
        product.category,
        product.stock,
        product.minStock,
        stateFor(product).label,
        (product.stock * product.price).toFixed(2),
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
    anchor.download = `inventario-san-melvin-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setToast("Inventario exportado a CSV.");
  };

  const openRestock = (product: Product) => {
    const suggested = Math.max(
      product.minStock * 2 - product.stock,
      product.stock <= 0 ? 20 : 10,
    );
    setQuantity(String(Math.ceil(suggested)));
    setRestockId(product.id);
  };

  const submitRestock = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected || saving) return;
    const delta = Math.round(Number(quantity));
    if (!Number.isFinite(delta) || delta <= 0) return;

    if (isDemo) {
      setItems((current) =>
        current.map((product) =>
          product.id === selected.id
            ? { ...product, stock: product.stock + delta }
            : product,
        ),
      );
      setToast(
        `Entrada registrada: +${delta} unidades de ${selected.name}. Cambio solo en esta sesión demo.`,
      );
      setRestockId(null);
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/admin/inventario", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "restock",
          productId: selected.id,
          quantity: delta,
        }),
      });
      const data = (await response.json()) as {
        message?: string;
        product?: { existencia: number };
        resolvedAlerts?: number;
      };

      if (!response.ok) {
        throw new Error(data.message ?? "No se pudo reponer el producto.");
      }

      setItems((current) =>
        current.map((product) =>
          product.id === selected.id
            ? {
                ...product,
                stock: Number(data.product?.existencia ?? product.stock + delta),
              }
            : product,
        ),
      );
      if (data.resolvedAlerts) {
        setAlerts((current) =>
          current.filter((alert) => alert.productId !== selected.id),
        );
      }
      setToast(data.message ?? `Entrada registrada para ${selected.name}.`);
      setRestockId(null);
      router.refresh();
    } catch (error) {
      setToast(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al registrar la entrada.",
      );
    } finally {
      setSaving(false);
    }
  };

  const resolveAlert = async (alert: StockAlert) => {
    if (resolving !== null) return;

    if (isDemo) {
      setAlerts((current) => current.filter((item) => item.id !== alert.id));
      setToast(`Alerta de ${alert.productName} marcada como atendida.`);
      return;
    }

    setResolving(alert.id);
    try {
      const response = await fetch("/api/admin/inventario", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "resolve-alert",
          alertId: alert.id,
          productId: alert.productId,
        }),
      });
      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(data.message ?? "No se pudo resolver la alerta.");
      }

      setAlerts((current) => current.filter((item) => item.id !== alert.id));
      setToast(data.message ?? "Alerta marcada como atendida.");
      router.refresh();
    } catch (error) {
      setToast(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al resolver la alerta.",
      );
    } finally {
      setResolving(null);
    }
  };

  const restockAlert = (alert: StockAlert) => {
    const product = items.find((item) => item.id === alert.productId);
    if (product) {
      openRestock(product);
      return;
    }

    setToast("El producto de esta alerta ya no está disponible en el catálogo.");
  };

  const nextStock = selected
    ? selected.stock + Math.max(0, Math.round(Number(quantity) || 0))
    : 0;

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="eyebrow">Almacén</p>
            {isDemo ? (
              <span className="rounded-full bg-amber-50 px-2 py-1 text-[11px] font-extrabold text-amber-700">
                Datos de demostración
              </span>
            ) : null}
          </div>
          <h1 className="mt-2 font-display text-[clamp(1.65rem,2.8vw,2.15rem)] font-semibold leading-tight tracking-[-0.04em] text-navy">
            Inventario
          </h1>
          <p className="mt-1 max-w-lg text-[13.5px] leading-5 text-muted">
            Controla existencias, detecta faltantes y registra nuevas entradas
            de mercadería.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-[12px] font-bold text-navy transition hover:border-brand/30 hover:text-brand"
          >
            <Icon name="download" size={13} />
            Exportar inventario
          </button>
          <button
            type="button"
            onClick={() => openRestock(lowStock[0] ?? items[0])}
            disabled={!items.length}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-3.5 text-[12px] font-extrabold text-white shadow-[0_10px_20px_-12px_rgba(15,118,110,.7)] transition hover:bg-brand-dark disabled:opacity-50"
          >
            <Icon name="plus" size={13} />
            Registrar entrada
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {
            label: "Unidades en stock",
            value: units.toLocaleString("es-SV"),
            helper: `${items.length} referencias activas`,
            icon: "boxes" as const,
            tone: "bg-brand-soft text-brand",
          },
          {
            label: "Valor del inventario",
            value: `$${inventoryValue.toLocaleString("es-SV", {
              maximumFractionDigits: 0,
            })}`,
            helper: "valorizado a precio de venta",
            icon: "chart" as const,
            tone: "bg-[#eef0fd] text-[#6575db]",
          },
          {
            label: "Stock bajo",
            value: String(lowStock.length),
            helper: "requieren reposición",
            icon: "alert" as const,
            tone: "bg-amber-50 text-amber-700",
          },
          {
            label: "Agotados",
            value: String(outOfStock.length),
            helper: "sin unidades disponibles",
            icon: "package" as const,
            tone: "bg-coral-soft text-coral",
          },
        ].map((card) => (
          <article
            key={card.label}
            className="rounded-2xl border border-line bg-white p-3.5 shadow-[0_2px_10px_rgba(11,47,74,0.025)] sm:p-4"
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${card.tone}`}
              >
                <Icon name={card.icon} size={15} />
              </span>
              <div className="min-w-0">
                <p className="text-[10.5px] font-bold uppercase leading-4 tracking-[0.08em] text-muted sm:text-[11px]">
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

      {alerts.length > 0 ? (
        <section className="rounded-2xl bg-gradient-to-br from-[#fff7ed] via-white to-white p-3.5 shadow-[0_2px_10px_rgba(11,47,74,0.025)] sm:p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-coral-soft text-coral">
                <Icon name="alert" size={15} />
              </span>
              <div>
                <h2 className="text-[14px] font-extrabold text-navy">
                  Alertas de stock activas
                </h2>
                <p className="mt-0.5 text-[12px] leading-4 text-muted">
                  Registros pendientes de <code>alertas_stock</code>. Repón o
                  marca cada alerta como atendida.
                </p>
              </div>
            </div>
            <span className="inline-flex w-fit items-center gap-1 rounded-full bg-coral-soft px-2.5 py-1 text-[13px] font-extrabold text-coral">
              {alerts.length} {alerts.length === 1 ? "alerta" : "alertas"}
            </span>
          </div>

          <div className="mt-3 grid gap-2 lg:grid-cols-2">
            {alerts.slice(0, 6).map((alert) => (
              <article
                key={alert.id}
                className="flex flex-col gap-2 rounded-xl bg-white p-3 shadow-[0_2px_8px_rgba(11,47,74,0.04)] sm:flex-row sm:items-center"
              >
                <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-sand">
                  <Image
                    src={alert.productImage}
                    alt=""
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-[13px] font-bold text-navy">
                    {alert.productName}
                  </p>
                  <p className="mt-1 text-[11.5px] leading-4 text-muted">
                    Alerta {alert.alertStock} u. · mín. {alert.alertMinStock} u.
                    · actual{" "}
                    <span className="font-extrabold text-navy">
                      {alert.currentStock} u.
                    </span>
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => restockAlert(alert)}
                    className="inline-flex h-7 items-center gap-1 rounded-lg bg-brand px-2.5 text-[12px] font-extrabold text-white transition hover:bg-brand-dark"
                  >
                    <Icon name="plus" size={10} />
                    Reponer
                  </button>
                  <button
                    type="button"
                    onClick={() => resolveAlert(alert)}
                    disabled={resolving === alert.id}
                    className="inline-flex h-7 items-center gap-1 rounded-lg bg-mint px-2.5 text-[12px] font-bold text-brand-deep transition hover:bg-mint-deep disabled:opacity-50"
                  >
                    <Icon name="check" size={10} />
                    {resolving === alert.id ? "Guardando..." : "Atendida"}
                  </button>
                </div>
              </article>
            ))}
          </div>

          {alerts.length > 6 ? (
            <p className="mt-2 text-[12px] font-semibold text-muted">
              Mostrando 6 de {alerts.length} alertas activas.
            </p>
          ) : null}
        </section>
      ) : null}

      {lowStock.length + outOfStock.length > 0 ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200/70 bg-gradient-to-r from-amber-50 via-[#fffaf0] to-white p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <div className="flex items-start gap-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-700">
              <Icon name="alert" size={15} />
            </span>
            <div>
              <p className="text-[12.5px] font-extrabold text-amber-900">
                {lowStock.length + outOfStock.length}{" "}
                {lowStock.length + outOfStock.length === 1
                  ? "producto necesita"
                  : "productos necesitan"}{" "}
                tu atención
              </p>
              <p className="mt-0.5 text-[11px] leading-4 text-amber-800/70">
                Repón los artículos con stock bajo para no perder ventas.
                {outOfStock.length
                  ? ` ${outOfStock.length} ya están agotados.`
                  : ""}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setFilter("bajo")}
              className="rounded-lg bg-amber-500 px-3 py-1.5 text-[11px] font-extrabold text-white transition hover:bg-amber-600"
            >
              Revisar alertas
            </button>
            {lowStock[0] ? (
              <button
                type="button"
                onClick={() => openRestock(lowStock[0])}
                className="rounded-lg border border-amber-300/70 bg-white px-3 py-1.5 text-[11px] font-bold text-amber-800 transition hover:bg-amber-50"
              >
                Reponer {lowStock[0].stock} u.
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="grid gap-3 xl:grid-cols-[1.8fr_1fr]">
        <section className="min-w-0 rounded-2xl border border-line bg-white shadow-[0_2px_10px_rgba(11,47,74,0.025)]">
          <div className="flex flex-col gap-3 p-3.5 sm:p-4">
            <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex gap-1 overflow-x-auto rounded-full bg-[#f3f7f7] p-1 no-scrollbar">
                {filters.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setFilter(item.key)}
                    className={`shrink-0 rounded-full px-2.5 py-1.5 text-[11.5px] font-bold transition ${
                      filter === item.key
                        ? "bg-white text-navy shadow-sm"
                        : "text-muted hover:text-navy"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <label className="relative block">
                  <span className="sr-only">Buscar en inventario</span>
                  <Icon
                    name="search"
                    size={14}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted/70"
                  />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Buscar producto..."
                    className="h-9 w-full rounded-lg border border-line bg-[#fafcfb] pl-9 pr-3 text-[12px] font-medium text-navy outline-none transition placeholder:text-muted/60 focus:border-brand/30 focus:bg-white focus:ring-4 focus:ring-brand/5 sm:w-[180px]"
                  />
                </label>
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  aria-label="Filtrar por categoría"
                  className="h-9 rounded-lg border border-line bg-[#fafcfb] px-2.5 text-[12px] font-semibold text-navy outline-none transition focus:border-brand/30"
                >
                  <option value="todas">Todas</option>
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-line/70">
              <table className="w-full min-w-[660px] table-fixed border-collapse text-left">
                <colgroup>
                  <col className="w-[29%]" />
                  <col className="w-[16%]" />
                  <col className="w-[9%]" />
                  <col className="w-[15%]" />
                  <col className="w-[15%]" />
                  <col className="w-[16%]" />
                </colgroup>
                <thead>
                  <tr className="border-b border-line/70 bg-[#fafcfb] text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-muted">
                    <th className="px-3 py-2.5">Producto</th>
                    <th className="px-2.5 py-2.5">Existencia</th>
                    <th className="px-2.5 py-2.5">Mínimo</th>
                    <th className="px-2.5 py-2.5">Estado</th>
                    <th className="px-2.5 py-2.5">Sugerencia</th>
                    <th className="px-3 py-2.5 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/60">
                  {filtered.map((product) => {
                    const state = stateFor(product);
                    const target = Math.max(product.minStock * 2, 10);
                    const suggestion = Math.max(0, target - product.stock);
                    const ratio = Math.min(
                      100,
                      Math.round(
                        (product.stock / Math.max(product.minStock * 3, 1)) * 100,
                      ),
                    );

                    return (
                      <tr
                        key={product.id}
                        className="group transition hover:bg-[#fafcfb]"
                      >
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-2.5">
                            <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-sand">
                              <Image
                                src={product.image}
                                alt=""
                                fill
                                sizes="36px"
                                className="object-cover"
                              />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-[12.5px] font-bold text-navy">
                                {product.name}
                              </p>
                              <p className="mt-0.5 text-[10px] text-muted">
                                {product.category} · #{String(product.id).padStart(3, "0")}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-2.5 py-2.5">
                          <div className="w-[100px]">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[12px] font-extrabold text-navy">
                                {product.stock} u.
                              </span>
                              <span
                                className={`text-[9.5px] font-bold ${
                                  product.stock <= product.minStock
                                    ? "text-amber-700"
                                    : "text-muted"
                                }`}
                              >
                                {ratio}%
                              </span>
                            </div>
                            <div className="mt-1 h-1 overflow-hidden rounded-full bg-[#eef2f0]">
                              <div
                                className={`h-full rounded-full ${state.bar}`}
                                style={{ width: `${Math.max(ratio, 4)}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-2.5 py-2.5">
                          <span className="text-[11.5px] font-semibold text-navy/70">
                            {product.minStock} u.
                          </span>
                        </td>
                        <td className="px-2.5 py-2.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-extrabold ${state.className}`}
                          >
                            <span
                              className={`h-1 w-1 rounded-full ${state.dot}`}
                            />
                            {state.label}
                          </span>
                        </td>
                        <td className="px-2.5 py-2.5">
                          {suggestion > 0 ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-[#f3f7f7] px-2 py-1 text-[10.5px] font-bold text-navy/70">
                              <Icon name="plus" size={9} />
                              {suggestion} u.
                            </span>
                          ) : (
                            <span className="text-[10.5px] text-muted">
                              Sin reposición
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => openRestock(product)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[10.5px] font-extrabold transition ${
                              suggestion > 0
                                ? "bg-brand text-white hover:bg-brand-dark"
                                : "border border-line text-navy hover:border-brand/30 hover:text-brand"
                            }`}
                          >
                            <Icon name="plus" size={10} />
                            Reponer
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filtered.length === 0 ? (
                <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-mist text-muted">
                    <Icon name="search" size={18} />
                  </span>
                  <p className="text-[13px] font-extrabold text-navy">
                    Sin resultados
                  </p>
                  <p className="max-w-xs text-[11.5px] leading-4 text-muted">
                    No hay productos que coincidan con este filtro.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setFilter("todos");
                      setCategory("todas");
                    }}
                    className="mt-1 rounded-lg bg-brand px-3 py-1.5 text-[11px] font-extrabold text-white"
                  >
                    Ver todo
                  </button>
                </div>
              ) : null}
            </div>

            <p className="text-[11px] text-muted">
              Mostrando <span className="font-bold text-navy">{filtered.length}</span>{" "}
              de <span className="font-bold text-navy">{items.length}</span>{" "}
              referencias · Valor filtrado:{" "}
              <span className="font-bold text-navy">
                {formatPrice(
                  filtered.reduce(
                    (sum, product) => sum + product.stock * product.price,
                    0,
                  ),
                )}
              </span>
            </p>
          </div>
        </section>

        <div className="space-y-3">
          <article className="rounded-2xl border border-line bg-white p-4 shadow-[0_2px_10px_rgba(11,47,74,0.025)] sm:p-5">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-[16px] font-extrabold text-navy">
                  Salud del inventario
                </h2>
                <p className="mt-1 text-[12px] text-muted">
                  Estado general del almacén
                </p>
              </div>
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-mint text-brand">
                <Icon name="shield" size={13} />
              </span>
            </div>

            <div className="mt-4 flex items-center gap-4">
              <div className="relative h-[104px] w-[104px] shrink-0">
                <div
                  className="h-full w-full rounded-full"
                  style={{
                    background: `conic-gradient(#0f766e 0% ${healthyPct}%, #f1b84b ${healthyPct}% ${
                      healthyPct + lowPct
                    }%, #ee5f7a ${healthyPct + lowPct}% 100%)`,
                  }}
                />
                <div className="absolute inset-[12px] grid place-items-center rounded-full bg-white">
                  <div className="text-center">
                    <p className="text-[22px] font-extrabold leading-none text-navy">
                      {healthyPct}%
                    </p>
                    <p className="mt-0.5 text-[9.5px] font-semibold uppercase tracking-wider text-muted">
                      óptimo
                    </p>
                  </div>
                </div>
              </div>
              <div className="space-y-2.5">
                {[
                  {
                    label: "Nivel óptimo",
                    value: healthy,
                    color: "#0f766e",
                    pct: healthyPct,
                  },
                  {
                    label: "Stock bajo",
                    value: lowStock.length,
                    color: "#f1b84b",
                    pct: lowPct,
                  },
                  {
                    label: "Agotados",
                    value: outOfStock.length,
                    color: "#ee5f7a",
                    pct: outPct,
                  },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <div>
                      <p className="text-[11.5px] font-bold text-navy">
                        {item.value} productos
                      </p>
                      <p className="text-[10px] text-muted">
                        {item.label} · {item.pct}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#f8faf9] p-3">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-brand">
                <Icon name="sparkles" size={13} />
              </span>
              <p className="text-[10.5px] leading-4 text-muted">
                {healthyPct >= 80
                  ? "Tu inventario está saludable. Mantén las alertas bajo control para seguir así."
                  : "Prioriza la reposición de los productos en amarillo y rojo para recuperar un nivel óptimo."}
              </p>
            </div>
          </article>

          <article className="rounded-2xl border border-line bg-white p-4 shadow-[0_2px_10px_rgba(11,47,74,0.025)] sm:p-5">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-[16px] font-extrabold text-navy">
                  Existencias por categoría
                </h2>
                <p className="mt-1 text-[12px] text-muted">
                  Unidades disponibles
                </p>
              </div>
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#eef0fd] text-[#6575db]">
                <Icon name="tag" size={13} />
              </span>
            </div>

            <div className="mt-3 space-y-3">
              {categorySummary.map((categoryItem) => (
                <div key={categoryItem.name}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[11.5px] font-bold text-navy/80">
                      {categoryItem.name}
                    </span>
                    <span className="shrink-0 text-[10.5px] font-extrabold text-navy">
                      {categoryItem.units} u.
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#eef2f0]">
                    <div
                      className="h-full rounded-full bg-brand/60"
                      style={{
                        width: `${Math.max(
                          6,
                          Math.round(
                            (categoryItem.units / maxCategoryUnits) * 100,
                          ),
                        )}%`,
                      }}
                    />
                  </div>
                  <p className="mt-1 text-[9.5px] text-muted">
                    {categoryItem.products} referencias
                    {categoryItem.alerts
                      ? ` · ${categoryItem.alerts} con alerta`
                      : " · todo en orden"}
                  </p>
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>

      {selected ? (
        <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center">
          <button
            type="button"
            onClick={() => setRestockId(null)}
            className="absolute inset-0 bg-navy/45 backdrop-blur-[2px]"
            aria-label="Cerrar formulario de reposición"
          />
          <div className="relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-[24px] bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-[24px] sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-1 text-[10.5px] font-extrabold uppercase tracking-wider text-brand">
                  <Icon name="boxes" size={9} />
                  Entrada de inventario
                </span>
                <h2 className="mt-2 font-display text-xl font-semibold tracking-tight text-navy">
                  Reponer stock
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setRestockId(null)}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line text-muted transition hover:bg-mist hover:text-navy"
                aria-label="Cerrar"
              >
                <Icon name="close" size={15} />
              </button>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-xl border border-line bg-[#fafcfb] p-3">
              <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-sand">
                <Image
                  src={selected.image}
                  alt=""
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </span>
              <div className="min-w-0">
                <p className="line-clamp-2 text-[12.5px] font-bold text-navy">
                  {selected.name}
                </p>
                <p className="mt-1 text-[10.5px] text-muted">
                  Existencia actual:{" "}
                  <span className="font-extrabold text-navy">
                    {selected.stock} u.
                  </span>{" "}
                  · mínimo {selected.minStock} u.
                </p>
              </div>
            </div>

            <form onSubmit={submitRestock} className="mt-4 space-y-3">
              <label className="block">
                <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wider text-muted">
                  Unidades a ingresar
                </span>
                <input
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                  type="number"
                  min="1"
                  step="1"
                  className="field !min-h-10 !rounded-lg !py-2 !text-[14px]"
                  autoFocus
                />
              </label>

              <div className="flex flex-wrap gap-1.5">
                {[10, 20, 30, 50].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setQuantity(String(value))}
                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${
                      quantity === String(value)
                        ? "border-brand bg-brand-soft text-brand"
                        : "border-line bg-white text-muted hover:border-brand/30 hover:text-brand"
                    }`}
                  >
                    +{value} u.
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between rounded-xl bg-mint/60 px-3 py-2.5">
                <span className="text-[11.5px] font-semibold text-brand-deep">
                  Nueva existencia
                </span>
                <span className="text-[17px] font-extrabold text-brand-deep">
                  {nextStock} u.
                </span>
              </div>

              <p className="rounded-lg bg-amber-50 px-2.5 py-2 text-[12px] leading-4 text-amber-800">
                {isDemo
                  ? "Modo demo: la entrada se refleja solo en esta sesión. Conecta la service role de Supabase para persistir movimientos."
                  : "La entrada se guardará en Supabase y resolverá las alertas activas del producto si supera el mínimo."}
              </p>

              <div className="flex items-center justify-end gap-2 border-t border-line/70 pt-4">
                <button
                  type="button"
                  onClick={() => setRestockId(null)}
                  className="h-9 rounded-xl border border-line px-4 text-[13px] font-bold text-navy transition hover:bg-mist"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-4 text-[13px] font-extrabold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Icon name="check" size={12} />
                  {saving ? "Guardando..." : "Registrar entrada"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {toast ? (
        <div className="fixed bottom-5 right-5 z-[90] flex max-w-[320px] animate-toast items-start gap-2.5 rounded-2xl bg-navy px-4 py-3 text-white shadow-[0_20px_50px_-20px_rgba(11,47,74,.7)]">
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
