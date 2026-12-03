"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";

import { Icon } from "@/components/ui/icons";
import type { Supplier } from "@/lib/types";

type AdminSuppliersProps = {
  suppliers: Supplier[];
  isDemo: boolean;
};

type FormState = {
  id?: number;
  name: string;
  phone: string;
  email: string;
  address: string;
  active: boolean;
};

const emptyForm: FormState = {
  name: "",
  phone: "",
  email: "",
  address: "",
  active: true,
};

export function AdminSuppliers({ suppliers, isDemo }: AdminSuppliersProps) {
  const router = useRouter();
  const [items, setItems] = useState(suppliers);
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null);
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
      (supplier) =>
        supplier.name.toLowerCase().includes(term) ||
        supplier.email.toLowerCase().includes(term) ||
        supplier.address.toLowerCase().includes(term),
    );
  }, [items, query]);

  const activeTotal = items.filter((supplier) => supplier.active).length;

  const openCreate = () => {
    setForm(emptyForm);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (supplier: Supplier) => {
    setForm({
      id: supplier.id,
      name: supplier.name,
      phone: supplier.phone,
      email: supplier.email,
      address: supplier.address,
      active: supplier.active,
    });
    setError(null);
    setModalOpen(true);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (form.name.trim().length < 2) {
      setError("Escribe el nombre del proveedor.");
      return;
    }

    if (isDemo) {
      const mapped: Supplier = {
        id: form.id ?? Math.max(0, ...items.map((item) => item.id)) + 1,
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        active: form.active,
      };
      setItems((current) =>
        form.id
          ? current.map((item) => (item.id === form.id ? mapped : item))
          : [mapped, ...current],
      );
      setToast(
        form.id ? "Proveedor actualizado en demo." : "Proveedor creado en demo.",
      );
      setModalOpen(false);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/proveedores", {
        method: form.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: form.id,
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          address: form.address.trim(),
          active: form.active,
        }),
      });
      const data = (await response.json()) as {
        message?: string;
        supplier?: {
          id_proveedor: number;
          nombre: string;
          telefono: string | null;
          correo: string | null;
          direccion: string | null;
          estado: boolean | null;
        };
      };

      if (!response.ok || !data.supplier) {
        throw new Error(data.message ?? "No se pudo guardar el proveedor.");
      }

      const saved = data.supplier;
      const mapped: Supplier = {
        id: Number(saved.id_proveedor),
        name: saved.nombre,
        phone: saved.telefono ?? "",
        email: saved.correo ?? "",
        address: saved.direccion ?? "",
        active: saved.estado !== false,
      };
      setItems((current) =>
        form.id
          ? current.map((item) => (item.id === mapped.id ? mapped : item))
          : [mapped, ...current],
      );
      setToast(data.message ?? "Proveedor guardado correctamente.");
      setModalOpen(false);
      router.refresh();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Ocurrió un error al guardar el proveedor.",
      );
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;

    if (isDemo) {
      setItems((current) =>
        current.filter((supplier) => supplier.id !== deleteTarget.id),
      );
      setToast("Proveedor eliminado en demo.");
      setDeleteTarget(null);
      return;
    }

    setDeleting(true);
    setDeleteError(null);
    try {
      const response = await fetch(
        `/api/admin/proveedores?id=${deleteTarget.id}`,
        { method: "DELETE" },
      );
      const data = (await response.json()) as { message?: string };
      if (!response.ok) {
        throw new Error(data.message ?? "No se pudo eliminar el proveedor.");
      }
      setItems((current) =>
        current.filter((supplier) => supplier.id !== deleteTarget.id),
      );
      setToast(data.message ?? "Proveedor eliminado.");
      setDeleteTarget(null);
      router.refresh();
    } catch (deleteFailure) {
      setDeleteError(
        deleteFailure instanceof Error
          ? deleteFailure.message
          : "Ocurrió un error al eliminar el proveedor.",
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
            <p className="eyebrow">Abastecimiento</p>
            {isDemo ? (
              <span className="rounded-full bg-amber-50 px-2 py-1 text-[13px] font-extrabold text-amber-700">
                Datos de demostración
              </span>
            ) : null}
          </div>
          <h1 className="mt-2 font-display text-[clamp(1.65rem,2.8vw,2.15rem)] font-semibold leading-tight tracking-[-0.04em] text-navy">
            Proveedores
          </h1>
          <p className="mt-1 max-w-lg text-[15px] leading-5 text-muted">
            Administra los contactos de abastecimiento y mantén tus canales de
            compra al día.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative block">
            <span className="sr-only">Buscar proveedor</span>
            <Icon
              name="search"
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted/70"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar proveedor..."
              className="h-9 w-full rounded-xl bg-white pl-9 pr-3 text-[14px] font-medium text-navy outline-none transition placeholder:text-muted/60 focus:ring-4 focus:ring-brand/10 sm:w-[220px]"
            />
          </label>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-3.5 text-[14px] font-extrabold text-white shadow-[0_10px_20px_-12px_rgba(15,118,110,.7)] transition hover:bg-brand-dark"
          >
            <Icon name="plus" size={13} />
            Nuevo proveedor
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {
            label: "Proveedores",
            value: String(items.length),
            icon: "truck" as const,
            tone: "bg-brand-soft text-brand",
          },
          {
            label: "Activos",
            value: String(activeTotal),
            icon: "check-circle" as const,
            tone: "bg-mint text-brand-deep",
          },
          {
            label: "Con correo",
            value: String(items.filter((item) => item.email).length),
            icon: "mail" as const,
            tone: "bg-[#eef0fd] text-[#6575db]",
          },
          {
            label: "Con teléfono",
            value: String(items.filter((item) => item.phone).length),
            icon: "phone" as const,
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
              <div>
                <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-muted">
                  {card.label}
                </p>
                <p className="mt-0.5 text-[22px] font-extrabold leading-tight text-navy">
                  {card.value}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <section className="rounded-2xl bg-white p-3.5 shadow-[0_2px_10px_rgba(11,47,74,0.025)] sm:p-4">
        <div className="overflow-x-auto rounded-xl">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="bg-[#fafcfb] text-[13px] font-extrabold uppercase tracking-[0.12em] text-muted">
                <th className="px-3 py-2.5">Proveedor</th>
                <th className="px-3 py-2.5">Contacto</th>
                <th className="px-3 py-2.5">Dirección</th>
                <th className="px-3 py-2.5">Estado</th>
                <th className="px-3 py-2.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((supplier) => (
                <tr
                  key={supplier.id}
                  className="group transition hover:bg-[#fafcfb]"
                >
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-[14px] font-extrabold text-brand">
                        {supplier.name
                          .split(" ")
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((part) => part[0])
                          .join("")
                          .toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="max-w-[190px] truncate text-[15px] font-bold text-navy">
                          {supplier.name}
                        </p>
                        <p className="mt-0.5 text-[13px] text-muted">
                          #{String(supplier.id).padStart(3, "0")}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <p className="max-w-[200px] truncate text-[14px] font-semibold text-navy/80">
                      {supplier.email || "Sin correo"}
                    </p>
                    <p className="mt-0.5 text-[13px] text-muted">
                      {supplier.phone || "Sin teléfono"}
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <p className="line-clamp-2 max-w-[220px] text-[14px] leading-4 text-muted">
                      {supplier.address || "Sin dirección registrada"}
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[13px] font-extrabold ${
                        supplier.active
                          ? "bg-mint text-brand-deep"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      <span
                        className={`h-1 w-1 rounded-full ${
                          supplier.active ? "bg-brand" : "bg-amber-500"
                        }`}
                      />
                      {supplier.active ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(supplier)}
                        className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[13px] font-bold text-navy/80 transition hover:bg-[#eef0fd] hover:text-[#6575db]"
                      >
                        <Icon name="edit" size={12} />
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError(null);
                          setDeleteTarget(supplier);
                        }}
                        className="grid h-7 w-7 place-items-center rounded-lg text-muted transition hover:bg-coral-soft hover:text-coral"
                        aria-label={`Eliminar ${supplier.name}`}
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
                <Icon name="truck" size={18} />
              </span>
              <p className="text-[15px] font-extrabold text-navy">
                No hay proveedores que coincidan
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
          <div className="relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-[24px] bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-[24px] sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-1 text-[12px] font-extrabold uppercase tracking-wider text-brand">
                  <Icon name="truck" size={9} />
                  Proveedor
                </span>
                <h2 className="mt-2 text-lg font-extrabold tracking-tight text-navy">
                  {form.id ? "Editar proveedor" : "Nuevo proveedor"}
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
              {[
                {
                  key: "name" as const,
                  label: "Nombre",
                  placeholder: "Ej. Distribuidora Farmacéutica SA",
                  type: "text",
                },
                {
                  key: "email" as const,
                  label: "Correo",
                  placeholder: "proveedor@correo.com",
                  type: "email",
                },
                {
                  key: "phone" as const,
                  label: "Teléfono",
                  placeholder: "2222-0000",
                  type: "tel",
                },
                {
                  key: "address" as const,
                  label: "Dirección",
                  placeholder: "Dirección de entrega o bodega",
                  type: "text",
                },
              ].map((field) => (
                <label key={field.key} className="block">
                  <span className="mb-1 block text-[13px] font-extrabold uppercase tracking-wider text-muted">
                    {field.label}
                  </span>
                  <input
                    value={form[field.key]}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        [field.key]: event.target.value,
                      }))
                    }
                    type={field.type}
                    placeholder={field.placeholder}
                    className="field min-h-10! rounded-lg! py-2! text-[15px]!"
                    autoFocus={field.key === "name"}
                  />
                </label>
              ))}

              <label className="flex items-center justify-between gap-3 rounded-xl bg-[#fafcfb] px-3 py-2.5">
                <span>
                  <span className="block text-[14px] font-bold text-navy">
                    Proveedor activo
                  </span>
                  <span className="mt-0.5 block text-[13px] text-muted">
                    Disponible para nuevas compras.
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
                  {saving ? "Guardando..." : "Guardar proveedor"}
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
                  Eliminar proveedor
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
