"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";

import { Icon } from "@/components/ui/icons";
import type { AdminCategory } from "@/lib/types";

type AdminCategoriesProps = {
  categories: AdminCategory[];
  isDemo: boolean;
};

type FormState = {
  id?: number;
  name: string;
  description: string;
  active: boolean;
};

const emptyForm: FormState = {
  name: "",
  description: "",
  active: true,
};

export function AdminCategories({
  categories,
  isDemo,
}: AdminCategoriesProps) {
  const router = useRouter();
  const [items, setItems] = useState(categories);
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminCategory | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);


  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    if (!modalOpen && !deleteTarget) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (modalOpen && !saving) setModalOpen(false);
      if (deleteTarget && !deleting) setDeleteTarget(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [modalOpen, deleteTarget, saving, deleting]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return items;
    return items.filter(
      (category) =>
        category.name.toLowerCase().includes(term) ||
        category.description.toLowerCase().includes(term),
    );
  }, [items, query]);

  const productTotal = items.reduce(
    (sum, category) => sum + category.productCount,
    0,
  );
  const activeTotal = items.filter((category) => category.active).length;

  const openCreate = () => {
    setForm(emptyForm);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (category: AdminCategory) => {
    setForm({
      id: category.id,
      name: category.name,
      description: category.description,
      active: category.active,
    });
    setError(null);
    setModalOpen(true);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (form.name.trim().length < 2) {
      setError("Escribe un nombre de categoría válido.");
      return;
    }

    if (isDemo) {
      const mapped: AdminCategory = {
        id: form.id ?? Math.max(0, ...items.map((item) => item.id)) + 1,
        name: form.name.trim(),
        slug: form.name
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, ""),
        description:
          form.description.trim() ||
          "Cuidado y bienestar para toda la familia.",
        image: "/products/p1.jpg",
        active: form.active,
        productCount: form.id
          ? (items.find((item) => item.id === form.id)?.productCount ?? 0)
          : 0,
      };
      setItems((current) =>
        form.id
          ? current.map((item) => (item.id === form.id ? mapped : item))
          : [mapped, ...current],
      );
      setToast(
        form.id
          ? "Categoría actualizada en esta sesión demo."
          : "Categoría creada en esta sesión demo.",
      );
      setModalOpen(false);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/categorias", {
        method: form.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: form.id,
          name: form.name.trim(),
          description: form.description.trim(),
          active: form.active,
        }),
      });
      const data = (await response.json()) as {
        message?: string;
        category?: {
          id_categoria: number;
          nombrecategoria: string;
          descripcion: string | null;
          estado: boolean | null;
        };
      };

      if (!response.ok || !data.category) {
        throw new Error(data.message ?? "No se pudo guardar la categoría.");
      }

      const saved = data.category;
      const mapped: AdminCategory = {
        id: Number(saved.id_categoria),
        name: saved.nombrecategoria,
        slug: saved.nombrecategoria
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, ""),
        description:
          saved.descripcion ?? "Cuidado y bienestar para toda la familia.",
        image:
          items.find((item) => item.id === Number(saved.id_categoria))?.image ??
          "/products/p1.jpg",
        active: saved.estado !== false,
        productCount:
          items.find((item) => item.id === Number(saved.id_categoria))
            ?.productCount ?? 0,
      };

      setItems((current) =>
        form.id
          ? current.map((item) => (item.id === mapped.id ? mapped : item))
          : [mapped, ...current],
      );
      setToast(data.message ?? "Categoría guardada correctamente.");
      setModalOpen(false);
      router.refresh();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Ocurrió un error al guardar la categoría.",
      );
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;

    if (deleteTarget.productCount > 0) {
      setDeleteError(
        "Esta categoría tiene productos asociados. Muévelos a otra categoría o desactívala.",
      );
      return;
    }

    if (isDemo) {
      setItems((current) =>
        current.filter((category) => category.id !== deleteTarget.id),
      );
      setToast("Categoría eliminada en esta sesión demo.");
      setDeleteTarget(null);
      return;
    }

    setDeleting(true);
    setDeleteError(null);
    try {
      const response = await fetch(
        `/api/admin/categorias?id=${deleteTarget.id}`,
        { method: "DELETE" },
      );
      const data = (await response.json()) as { message?: string };
      if (!response.ok) {
        throw new Error(data.message ?? "No se pudo eliminar la categoría.");
      }
      setItems((current) =>
        current.filter((category) => category.id !== deleteTarget.id),
      );
      setToast(data.message ?? "Categoría eliminada.");
      setDeleteTarget(null);
      router.refresh();
    } catch (deleteFailure) {
      setDeleteError(
        deleteFailure instanceof Error
          ? deleteFailure.message
          : "Ocurrió un error al eliminar la categoría.",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="eyebrow">Catálogo</p>
            {isDemo ? (
              <span className="rounded-full bg-amber-50 px-2 py-1 text-[13px] font-extrabold text-amber-700">
                Datos de demostración
              </span>
            ) : null}
          </div>
          <h1 className="mt-2 font-display text-[clamp(1.65rem,2.8vw,2.15rem)] font-semibold leading-tight tracking-[-0.04em] text-navy">
            Categorías
          </h1>
          <p className="mt-1 max-w-lg text-[15px] leading-5 text-muted">
            Organiza el catálogo, activa o desactiva categorías y controla los
            productos asociados.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative block">
            <span className="sr-only">Buscar categoría</span>
            <Icon
              name="search"
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted/70"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar categoría..."
              className="h-9 w-full rounded-xl bg-white pl-9 pr-3 text-[14px] font-medium text-navy outline-none transition placeholder:text-muted/60 focus:ring-4 focus:ring-brand/10 sm:w-[220px]"
            />
          </label>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-3.5 text-[14px] font-extrabold text-white shadow-[0_10px_20px_-12px_rgba(15,118,110,.7)] transition hover:bg-brand-dark"
          >
            <Icon name="plus" size={13} />
            Nueva categoría
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {
            label: "Categorías",
            value: String(items.length),
            helper: "en el catálogo",
            icon: "tag" as const,
            tone: "bg-brand-soft text-brand",
          },
          {
            label: "Activas",
            value: String(activeTotal),
            helper: "visibles en la tienda",
            icon: "check-circle" as const,
            tone: "bg-mint text-brand-deep",
          },
          {
            label: "Productos",
            value: String(productTotal),
            helper: "asociados en total",
            icon: "pill" as const,
            tone: "bg-[#eef0fd] text-[#6575db]",
          },
          {
            label: "Inactivas",
            value: String(items.length - activeTotal),
            helper: "ocultas al público",
            icon: "eye-off" as const,
            tone: "bg-amber-50 text-amber-700",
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
                <p className="truncate text-[13px] font-bold uppercase tracking-[0.08em] text-muted">
                  {card.label}
                </p>
                <p className="mt-0.5 text-[22px] font-extrabold leading-tight tracking-tight text-navy">
                  {card.value}
                </p>
              </div>
            </div>
            <p className="mt-2 text-[13px] text-muted">{card.helper}</p>
          </article>
        ))}
      </div>

      <section className="rounded-2xl bg-white p-3.5 shadow-[0_2px_10px_rgba(11,47,74,0.025)] sm:p-4">
        <div className="overflow-x-auto rounded-xl">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="bg-[#fafcfb] text-[13px] font-extrabold uppercase tracking-[0.12em] text-muted">
                <th className="px-3 py-2.5">Categoría</th>
                <th className="px-3 py-2.5">Descripción</th>
                <th className="px-3 py-2.5">Productos</th>
                <th className="px-3 py-2.5">Estado</th>
                <th className="px-3 py-2.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((category) => (
                <tr
                  key={category.id}
                  className="group transition hover:bg-[#fafcfb]"
                >
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-sand">
                        <Image
                          src={category.image}
                          alt=""
                          fill
                          sizes="36px"
                          className="object-cover"
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="max-w-[190px] truncate text-[15px] font-bold text-navy">
                          {category.name}
                        </p>
                        <p className="mt-0.5 text-[13px] text-muted">
                          #{String(category.id).padStart(3, "0")}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <p className="line-clamp-2 max-w-[280px] text-[14px] leading-4 text-muted">
                      {category.description}
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <span className="rounded-md bg-mist px-2 py-1 text-[13px] font-bold text-navy/70">
                      {category.productCount}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[13px] font-extrabold ${
                        category.active
                          ? "bg-mint text-brand-deep"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      <span
                        className={`h-1 w-1 rounded-full ${
                          category.active ? "bg-brand" : "bg-amber-500"
                        }`}
                      />
                      {category.active ? "Activa" : "Inactiva"}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(category)}
                        className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[13px] font-bold text-navy/80 transition hover:bg-[#eef0fd] hover:text-[#6575db]"
                      >
                        <Icon name="edit" size={12} />
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError(null);
                          setDeleteTarget(category);
                        }}
                        className="grid h-7 w-7 place-items-center rounded-lg text-muted transition hover:bg-coral-soft hover:text-coral"
                        aria-label={`Eliminar ${category.name}`}
                      >
                        <Icon name="trash" size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-mist text-muted">
                <Icon name="tag" size={18} />
              </span>
              <p className="text-[15px] font-extrabold text-navy">
                No hay categorías que coincidan
              </p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-1 rounded-lg bg-brand px-3 py-1.5 text-[13px] font-extrabold text-white"
              >
                Limpiar búsqueda
              </button>
            </div>
          ) : null}
        </div>
      </section>

      {modalOpen ? (
        <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center">
          <button
            type="button"
            onClick={() => setModalOpen(false)}
            className="absolute inset-0 bg-navy/45 backdrop-blur-[2px]"
            aria-label="Cerrar formulario"
          />
          <div className="relative z-10 w-full rounded-t-[24px] bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-[24px] sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-1 text-[12px] font-extrabold uppercase tracking-wider text-brand">
                  <Icon name="tag" size={9} />
                  Catálogo
                </span>
                <h2 className="mt-2 text-lg font-extrabold tracking-tight text-navy">
                  {form.id ? "Editar categoría" : "Nueva categoría"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-lg bg-mist text-muted transition hover:text-navy"
                aria-label="Cerrar"
              >
                <Icon name="close" size={15} />
              </button>
            </div>

            <form onSubmit={submit} className="mt-4 space-y-3">
              <label className="block">
                <span className="mb-1 block text-[13px] font-extrabold uppercase tracking-wider text-muted">
                  Nombre
                </span>
                <input
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder="Ej. Vitaminas y suplementos"
                  className="field min-h-10! rounded-lg! py-2! text-[15px]!"
                  autoFocus
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[13px] font-extrabold uppercase tracking-wider text-muted">
                  Descripción
                </span>
                <textarea
                  value={form.description}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  rows={3}
                  placeholder="Describe qué productos agrupa esta categoría..."
                  className="field min-h-10! resize-none rounded-lg! py-2! text-[15px]!"
                />
              </label>

              <label className="flex items-center justify-between gap-3 rounded-xl bg-[#fafcfb] px-3 py-2.5">
                <span>
                  <span className="block text-[14px] font-bold text-navy">
                    Categoría activa
                  </span>
                  <span className="mt-0.5 block text-[13px] text-muted">
                    Visible en la tienda para los clientes.
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      active: event.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-[#0f766e]"
                />
              </label>

              {error ? (
                <p className="flex items-start gap-1.5 rounded-lg bg-coral-soft px-3 py-2 text-[14px] font-semibold leading-4 text-coral">
                  <Icon name="alert" size={12} className="mt-0.5 shrink-0" />
                  {error}
                </p>
              ) : null}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-9 rounded-xl bg-mist px-4 text-[14px] font-bold text-navy transition hover:bg-[#e9efed]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-4 text-[14px] font-extrabold text-white transition hover:bg-brand-dark disabled:opacity-60"
                >
                  <Icon name="check" size={12} />
                  {saving ? "Guardando..." : "Guardar categoría"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {deleteTarget ? (
        <div className="fixed inset-0 z-[85] flex items-end justify-center sm:items-center">
          <button
            type="button"
            onClick={() => {
              if (!deleting) setDeleteTarget(null);
            }}
            className="absolute inset-0 bg-navy/45 backdrop-blur-[2px]"
            aria-label="Cancelar eliminación"
          />
          <div className="relative z-10 w-full rounded-t-[24px] bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-[24px] sm:p-6">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-coral-soft text-coral">
                <Icon name="trash" size={17} />
              </span>
              <div>
                <h2 className="text-lg font-extrabold tracking-tight text-navy">
                  Eliminar categoría
                </h2>
                <p className="mt-1 text-[15px] leading-5 text-muted">
                  ¿Deseas eliminar{" "}
                  <span className="font-extrabold text-navy">
                    {deleteTarget.name}
                  </span>
                  ? Esta acción no se puede deshacer.
                </p>
              </div>
            </div>

            {deleteTarget.productCount > 0 ? (
              <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-[14px] leading-4 text-amber-800">
                Esta categoría tiene {deleteTarget.productCount} producto
                {deleteTarget.productCount === 1 ? "" : "s"} asociado
                {deleteTarget.productCount === 1 ? "" : "s"}. Mueve los
                productos antes de eliminarla o desactívala.
              </p>
            ) : null}

            {deleteError ? (
              <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-coral-soft px-3 py-2 text-[14px] font-semibold leading-4 text-coral">
                <Icon name="alert" size={12} className="mt-0.5 shrink-0" />
                {deleteError}
              </p>
            ) : null}

            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="h-9 rounded-xl bg-mist px-4 text-[14px] font-bold text-navy transition hover:bg-[#e9efed] disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-coral px-4 text-[14px] font-extrabold text-white transition hover:bg-[#d94d67] disabled:opacity-60"
              >
                <Icon name="trash" size={12} />
                {deleting ? "Eliminando..." : "Eliminar"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {toast ? (
        <div className="fixed bottom-5 right-5 z-[90] flex max-w-[340px] animate-toast items-start gap-2.5 rounded-2xl bg-navy px-4 py-3 text-white shadow-[0_20px_50px_-20px_rgba(11,47,74,.7)]">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-mint text-brand-deep">
            <Icon name="check" size={12} />
          </span>
          <p className="text-[14px] font-semibold leading-4">{toast}</p>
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
