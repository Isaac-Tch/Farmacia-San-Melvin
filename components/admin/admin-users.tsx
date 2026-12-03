"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";

import { Icon } from "@/components/ui/icons";
import { formatDate, initials } from "@/lib/format";
import type { AdminRole, AdminUser } from "@/lib/types";

type AdminUsersProps = {
  users: AdminUser[];
  roles: AdminRole[];
  currentUserId: number | null;
  isDemo: boolean;
};

type FormState = {
  id?: number;
  name: string;
  email: string;
  password: string;
  roleId: number;
};

function isAdminRole(role: string) {
  const normalized = role.trim().toLowerCase();
  return normalized === "admin" || normalized === "administrador";
}

export function AdminUsers({
  users,
  roles,
  currentUserId,
  isDemo,
}: AdminUsersProps) {
  const router = useRouter();
  const defaultRole = roles.find((role) => !isAdminRole(role.name))?.id ?? 1;
  const [items, setItems] = useState(users);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("todos");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    password: "",
    roleId: defaultRole,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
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

  const adminRoleIds = useMemo(
    () => roles.filter((role) => isAdminRole(role.name)).map((role) => role.id),
    [roles],
  );
  const adminCount = items.filter((user) =>
    adminRoleIds.includes(user.roleId),
  ).length;

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return items.filter((user) => {
      const matchesTerm =
        !term ||
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term);
      const matchesRole =
        roleFilter === "todos" ||
        (roleFilter === "admin" && adminRoleIds.includes(user.roleId)) ||
        (roleFilter === "cliente" && !adminRoleIds.includes(user.roleId));
      return matchesTerm && matchesRole;
    });
  }, [items, query, roleFilter, adminRoleIds]);

  const openCreate = () => {
    setForm({
      name: "",
      email: "",
      password: "",
      roleId: defaultRole,
    });
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (user: AdminUser) => {
    setForm({
      id: user.id,
      name: user.name,
      email: user.email,
      password: "",
      roleId: user.roleId,
    });
    setError(null);
    setModalOpen(true);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (form.name.trim().length < 3) {
      setError("Escribe el nombre completo del usuario.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }
    if (!form.id) {
      if (
        form.password.length < 8 ||
        !/\d/.test(form.password) ||
        !/[a-zA-ZáéíóúÁÉÍÓÚñÑ]/.test(form.password)
      ) {
        setError(
          "La contraseña debe tener al menos 8 caracteres e incluir números y letras.",
        );
        return;
      }
    } else if (
      form.password &&
      (form.password.length < 8 ||
        !/\d/.test(form.password) ||
        !/[a-zA-ZáéíóúÁÉÍÓÚñÑ]/.test(form.password))
    ) {
      setError(
        "La nueva contraseña debe tener al menos 8 caracteres e incluir números y letras.",
      );
      return;
    }

    const role = roles.find((item) => item.id === form.roleId);

    if (isDemo) {
      const mapped: AdminUser = {
        id: form.id ?? Math.max(0, ...items.map((item) => item.id)) + 1,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        roleId: form.roleId,
        role: role?.name ?? "Cliente",
        registeredAt: form.id
          ? (items.find((item) => item.id === form.id)?.registeredAt ?? "")
          : new Date().toISOString(),
      };
      setItems((current) =>
        form.id
          ? current.map((item) => (item.id === form.id ? mapped : item))
          : [mapped, ...current],
      );
      setToast(
        form.id ? "Usuario actualizado en demo." : "Usuario creado en demo.",
      );
      setModalOpen(false);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/usuarios", {
        method: form.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: form.id,
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password || undefined,
          roleId: form.roleId,
        }),
      });
      const data = (await response.json()) as {
        message?: string;
        user?: {
          id_usuario: number;
          nombre: string;
          correo: string;
          fecha_registro: string | null;
          id_rol: number | null;
          rol: string;
        };
      };

      if (!response.ok || !data.user) {
        throw new Error(data.message ?? "No se pudo guardar el usuario.");
      }

      const saved = data.user;
      const mapped: AdminUser = {
        id: Number(saved.id_usuario),
        name: saved.nombre,
        email: saved.correo,
        roleId: Number(saved.id_rol ?? 1),
        role: saved.rol,
        registeredAt: saved.fecha_registro ?? "",
      };
      setItems((current) =>
        form.id
          ? current.map((item) => (item.id === mapped.id ? mapped : item))
          : [mapped, ...current],
      );
      setToast(data.message ?? "Usuario guardado correctamente.");
      setModalOpen(false);
      router.refresh();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Ocurrió un error al guardar el usuario.",
      );
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;

    if (deleteTarget.id === currentUserId) {
      setDeleteError("No puedes eliminar tu propia cuenta mientras la usas.");
      return;
    }

    if (
      adminRoleIds.includes(deleteTarget.roleId) &&
      adminCount <= 1
    ) {
      setDeleteError("No puedes eliminar al último administrador.");
      return;
    }

    if (isDemo) {
      setItems((current) =>
        current.filter((user) => user.id !== deleteTarget.id),
      );
      setToast("Usuario eliminado en demo.");
      setDeleteTarget(null);
      return;
    }

    setDeleting(true);
    setDeleteError(null);
    try {
      const response = await fetch(
        `/api/admin/usuarios?id=${deleteTarget.id}`,
        { method: "DELETE" },
      );
      const data = (await response.json()) as { message?: string };
      if (!response.ok) {
        throw new Error(data.message ?? "No se pudo eliminar el usuario.");
      }
      setItems((current) =>
        current.filter((user) => user.id !== deleteTarget.id),
      );
      setToast(data.message ?? "Usuario eliminado.");
      setDeleteTarget(null);
      router.refresh();
    } catch (deleteFailure) {
      setDeleteError(
        deleteFailure instanceof Error
          ? deleteFailure.message
          : "Ocurrió un error al eliminar el usuario.",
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
            <p className="eyebrow">Equipo y clientes</p>
            {isDemo ? (
              <span className="rounded-full bg-amber-50 px-2 py-1 text-[13px] font-extrabold text-amber-700">
                Datos de demostración
              </span>
            ) : null}
          </div>
          <h1 className="mt-2 font-display text-[clamp(1.65rem,2.8vw,2.15rem)] font-semibold leading-tight tracking-[-0.04em] text-navy">
            Usuarios
          </h1>
          <p className="mt-1 max-w-lg text-[15px] leading-5 text-muted">
            Crea cuentas, asigna roles y administra el acceso al panel y a la
            tienda.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative block">
            <span className="sr-only">Buscar usuario</span>
            <Icon
              name="search"
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted/70"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar usuario..."
              className="h-9 w-full rounded-xl bg-white pl-9 pr-3 text-[14px] font-medium text-navy outline-none transition placeholder:text-muted/60 focus:ring-4 focus:ring-brand/10 sm:w-[220px]"
            />
          </label>
          <select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            aria-label="Filtrar por rol"
            className="h-9 rounded-xl bg-white px-3 text-[14px] font-bold text-navy outline-none"
          >
            <option value="todos">Todos los roles</option>
            <option value="admin">Administradores</option>
            <option value="cliente">Clientes</option>
          </select>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-3.5 text-[14px] font-extrabold text-white shadow-[0_10px_20px_-12px_rgba(15,118,110,.7)] transition hover:bg-brand-dark"
          >
            <Icon name="plus" size={13} />
            Nuevo usuario
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {
            label: "Usuarios",
            value: String(items.length),
            icon: "users" as const,
            tone: "bg-brand-soft text-brand",
          },
          {
            label: "Administradores",
            value: String(adminCount),
            icon: "shield" as const,
            tone: "bg-[#eef0fd] text-[#6575db]",
          },
          {
            label: "Clientes",
            value: String(items.length - adminCount),
            icon: "user" as const,
            tone: "bg-mint text-brand-deep",
          },
          {
            label: "Nuevos este año",
            value: String(
              items.filter(
                (user) =>
                  user.registeredAt &&
                  new Date(user.registeredAt).getFullYear() ===
                    new Date().getFullYear(),
              ).length,
            ),
            icon: "calendar" as const,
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
                <th className="px-3 py-2.5">Usuario</th>
                <th className="px-3 py-2.5">Rol</th>
                <th className="px-3 py-2.5">Registro</th>
                <th className="px-3 py-2.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => {
                const admin = adminRoleIds.includes(user.roleId);
                const isSelf = user.id === currentUserId;
                return (
                  <tr
                    key={user.id}
                    className="group transition hover:bg-[#fafcfb]"
                  >
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[14px] font-extrabold ${
                            admin
                              ? "bg-[#eef0fd] text-[#6575db]"
                              : "bg-brand-soft text-brand"
                          }`}
                        >
                          {initials(user.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 text-[15px] font-bold text-navy">
                            <span className="max-w-[190px] truncate">
                              {user.name}
                            </span>
                            {isSelf ? (
                              <span className="rounded-full bg-mint px-1.5 py-0.5 text-[12px] font-extrabold text-brand-deep">
                                Tú
                              </span>
                            ) : null}
                          </p>
                          <p className="mt-0.5 max-w-[220px] truncate text-[13px] text-muted">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[13px] font-extrabold ${
                          admin
                            ? "bg-[#eef0fd] text-[#6575db]"
                            : "bg-mist text-navy/70"
                        }`}
                      >
                        <Icon
                          name={admin ? "shield" : "user"}
                          size={10}
                        />
                        {user.role}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <p className="text-[14px] font-semibold text-navy/70">
                        {user.registeredAt
                          ? formatDate(user.registeredAt)
                          : "Sin fecha"}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(user)}
                          className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[13px] font-bold text-navy/80 transition hover:bg-[#eef0fd] hover:text-[#6575db]"
                        >
                          <Icon name="edit" size={12} />
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError(null);
                            setDeleteTarget(user);
                          }}
                          disabled={isSelf}
                          className="grid h-7 w-7 place-items-center rounded-lg text-muted transition hover:bg-coral-soft hover:text-coral disabled:cursor-not-allowed disabled:opacity-30"
                          aria-label={`Eliminar ${user.name}`}
                          title={
                            isSelf
                              ? "No puedes eliminar tu propia cuenta"
                              : "Eliminar usuario"
                          }
                        >
                          <Icon name="trash" size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-mist text-muted">
                <Icon name="users" size={18} />
              </span>
              <p className="text-[15px] font-extrabold text-navy">
                No hay usuarios que coincidan
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setRoleFilter("todos");
                }}
                className="mt-1 rounded-lg bg-brand px-3 py-1.5 text-[13px] font-extrabold text-white"
              >
                Limpiar filtros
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
                  <Icon name="users" size={9} />
                  Cuenta
                </span>
                <h2 className="mt-2 text-lg font-extrabold tracking-tight text-navy">
                  {form.id ? "Editar usuario" : "Nuevo usuario"}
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
                  Nombre completo
                </span>
                <input
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder="Ej. Ana María López"
                  className="field min-h-10! rounded-lg! py-2! text-[15px]!"
                  autoFocus
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[13px] font-extrabold uppercase tracking-wider text-muted">
                  Correo electrónico
                </span>
                <input
                  value={form.email}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      email: event.target.value,
                    }))
                  }
                  type="email"
                  placeholder="usuario@correo.com"
                  className="field min-h-10! rounded-lg! py-2! text-[15px]!"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[13px] font-extrabold uppercase tracking-wider text-muted">
                  {form.id ? "Nueva contraseña (opcional)" : "Contraseña"}
                </span>
                <input
                  value={form.password}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      password: event.target.value,
                    }))
                  }
                  type="password"
                  placeholder={
                    form.id
                      ? "Déjala vacía para conservar la actual"
                      : "Mínimo 8 caracteres, números y letras"
                  }
                  className="field min-h-10! rounded-lg! py-2! text-[15px]!"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[13px] font-extrabold uppercase tracking-wider text-muted">
                  Rol
                </span>
                <select
                  value={form.roleId}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      roleId: Number(event.target.value),
                    }))
                  }
                  className="field min-h-10! rounded-lg! py-2! text-[15px]!"
                >
                  {roles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </select>
              </label>

              {form.id &&
              items.find((user) => user.id === form.id) &&
              adminRoleIds.includes(form.roleId) === false &&
              adminRoleIds.includes(
                items.find((user) => user.id === form.id)?.roleId ?? 0,
              ) &&
              adminCount <= 1 ? (
                <p className="rounded-lg bg-amber-50 px-3 py-2 text-[13px] leading-4 text-amber-800">
                  Este es el último administrador. No puedes quitarle el rol.
                </p>
              ) : null}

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
                  {saving ? "Guardando..." : "Guardar usuario"}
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
                  Eliminar usuario
                </h2>
                <p className="mt-1 text-[15px] leading-5 text-muted">
                  ¿Deseas eliminar la cuenta de{" "}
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
