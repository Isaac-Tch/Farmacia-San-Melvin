"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { Logo } from "@/components/brand/logo";
import { Icon, type IconName } from "@/components/ui/icons";
import { initials } from "@/lib/format";
import type { SessionUser } from "@/lib/types";

type AdminShellProps = {
  children: React.ReactNode;
  user: SessionUser | null;
};

const primaryNav: { label: string; href: string; icon: IconName }[] = [
  { label: "Panel de control", href: "/admin", icon: "grid" },
  { label: "Productos", href: "/admin/productos", icon: "pill" },
  { label: "Categorías", href: "/admin/categorias", icon: "tag" },
  { label: "Proveedores", href: "/admin/proveedores", icon: "truck" },
  { label: "Ventas", href: "/admin/ventas", icon: "chart" },
  { label: "Inventario", href: "/admin/inventario", icon: "boxes" },
  { label: "Usuarios", href: "/admin/usuarios", icon: "users" },
];

const secondaryNav: { label: string; href: string; icon: IconName }[] = [
  { label: "Mi cuenta", href: "/cuenta", icon: "user" },
  { label: "Ver tienda", href: "/", icon: "external" },
];

const pageLabels: Record<string, string> = {
  "/admin": "Resumen general",
  "/admin/productos": "Productos",
  "/admin/categorias": "Categorías",
  "/admin/proveedores": "Proveedores",
  "/admin/ventas": "Ventas",
  "/admin/inventario": "Inventario",
  "/admin/usuarios": "Usuarios",
};

export function AdminShell({ children, user }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [clock, setClock] = useState("");
  const [search, setSearch] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateClock = () => {
      setClock(
        new Intl.DateTimeFormat("es-SV", {
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date()),
      );
    };
    updateClock();
    const timer = window.setInterval(updateClock, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [mobileOpen]);

  useEffect(() => {
    const handleClick = (event: PointerEvent) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener("pointerdown", handleClick);
    return () => document.removeEventListener("pointerdown", handleClick);
  }, []);

  const todayLabel = new Intl.DateTimeFormat("es-SV", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date());

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    const term = search.trim();
    router.push(
      term ? `/admin/productos?q=${encodeURIComponent(term)}` : "/admin/productos",
    );
  };

  const logout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const navLink = (item: { label: string; href: string; icon: IconName }) => {
    const active =
      item.href === "/admin"
        ? pathname === "/admin"
        : pathname.startsWith(item.href);

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => {
          setMobileOpen(false);
          setNotificationsOpen(false);
        }}
        aria-current={active ? "page" : undefined}
        className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-bold transition ${
          active
            ? "bg-navy text-white shadow-[0_8px_20px_-12px_rgba(11,47,74,.7)]"
            : "text-navy/60 hover:bg-[#eef4f6] hover:text-navy"
        }`}
      >
        <span
          className={`grid h-7 w-7 place-items-center rounded-lg transition ${
            active
              ? "bg-white/10 text-mint-deep"
              : "text-muted group-hover:text-brand"
          }`}
        >
          <Icon name={item.icon} size={15} />
        </span>
        {item.label}
        {active ? (
          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-mint-deep" />
        ) : null}
      </Link>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 pb-6 pt-5">
        <Logo compact />
        <span className="rounded-full bg-brand-soft px-2 py-1 text-[11px] font-extrabold uppercase tracking-wide text-brand">
          Admin
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3">
        <p className="px-3 pb-2 text-[11.5px] font-extrabold uppercase tracking-[0.17em] text-muted/70">
          General
        </p>
        <div className="space-y-1">{primaryNav.map(navLink)}</div>

        <p className="px-3 pb-2 pt-5 text-[11.5px] font-extrabold uppercase tracking-[0.17em] text-muted/70">
          Cuenta
        </p>
        <div className="space-y-1">{secondaryNav.map(navLink)}</div>

        <div className="relative mt-6 overflow-hidden rounded-2xl bg-brand-soft p-4">
          <div className="absolute -right-7 -top-8 h-20 w-20 rounded-full border-[14px] border-white/50" />
          <span className="relative grid h-8 w-8 place-items-center rounded-full bg-white text-brand">
            <Icon name="stethoscope" size={15} />
          </span>
          <p className="relative mt-3 text-[13px] font-extrabold text-navy">
            ¿Necesitas ayuda?
          </p>
          <p className="relative mt-1 text-[11.5px] leading-4 text-muted">
            Contacta al equipo de soporte de San Melvin.
          </p>
          <a
            href="tel:+50322501100"
            className="relative mt-2.5 flex items-center gap-1 text-[11.5px] font-extrabold text-brand transition hover:text-brand-dark"
          >
            <Icon name="phone" size={10} />
            +503 2250-1100
          </a>
        </div>
      </nav>

      <div className="border-t border-line p-3">
        <div className="flex items-center gap-2.5 rounded-xl px-2 py-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-navy text-[12px] font-extrabold text-white">
            {user ? initials(user.name) : "AD"}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-extrabold text-navy">
              {user?.name ?? "Administrador demo"}
            </p>
            <p className="truncate text-[11px] text-muted">
              {user?.email ?? "Sesión de demostración"}
            </p>
          </div>
          {user ? (
            <button
              type="button"
              onClick={logout}
              disabled={loggingOut}
              className="grid h-7 w-7 place-items-center rounded-lg text-muted transition hover:bg-coral-soft hover:text-coral"
              aria-label="Cerrar sesión"
            >
              <Icon name="logout" size={14} />
            </button>
          ) : (
            <Link
              href="/login"
              className="grid h-7 w-7 place-items-center rounded-lg text-brand hover:bg-white"
              aria-label="Iniciar sesión"
            >
              <Icon name="arrow-right" size={14} />
            </Link>
          )}
        </div>
        <p className="mt-1 px-2 text-[10.5px] text-muted/60">
          San Melvin Admin · v1.0
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f3f7fa]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] border-r border-line bg-white lg:block">
        {sidebarContent}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-navy/45 backdrop-blur-[2px]"
            aria-label="Cerrar menú"
          />
          <aside className="absolute left-0 top-0 h-full w-[88%] max-w-[290px] bg-white shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 border-b border-line/80 bg-[#f3f7fa]/85 backdrop-blur-xl">
          <div className="flex h-[66px] items-center gap-3 px-4 sm:px-6 lg:px-7">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line bg-white text-navy lg:hidden"
              aria-label="Abrir menú del panel"
            >
              <Icon name="menu" size={18} />
            </button>

            <div className="shrink-0 lg:hidden">
              <Logo compact />
            </div>

            <div className="hidden items-center gap-2 text-[12px] font-semibold text-muted lg:flex">
              <span>Administración</span>
              <Icon name="chevron-right" size={10} />
              <span className="font-extrabold text-navy">
                {pageLabels[pathname] ?? "Panel"}
              </span>
            </div>

            <form
              onSubmit={submitSearch}
              className="relative ml-auto hidden w-full max-w-[270px] sm:block lg:ml-8"
            >
              <span className="sr-only">Buscar en el panel</span>
              <Icon
                name="search"
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted/70"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar productos..."
                className="h-9 w-full rounded-full border border-line bg-white pl-9 pr-12 text-[13px] font-medium text-navy outline-none transition placeholder:text-muted/60 focus:border-brand/30 focus:ring-4 focus:ring-brand/5"
              />
              <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded-md border border-line px-1.5 py-0.5 text-[10.5px] font-bold text-muted/60">
                ↵
              </span>
            </form>

            <div className="ml-auto flex items-center gap-1.5 sm:ml-3 sm:gap-2">
              {!user ? (
                <Link
                  href="/login"
                  className="hidden items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-[11.5px] font-bold text-amber-700 md:flex"
                >
                  <Icon name="alert" size={11} />
                  Modo demo
                </Link>
              ) : null}

              <div className="hidden items-center gap-2 border-l border-line pl-3 xl:flex">
                <span className="text-[11.5px] font-semibold capitalize text-muted">
                  {todayLabel}
                </span>
                <span className="rounded-md bg-white px-1.5 py-1 text-[11.5px] font-bold text-navy">
                  {clock || "--:--"}
                </span>
              </div>

              <div ref={notificationRef} className="relative">
                <button
                  type="button"
                  onClick={() => setNotificationsOpen((current) => !current)}
                  className="relative grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-navy transition hover:border-brand/30 hover:text-brand"
                  aria-label="Notificaciones"
                  aria-expanded={notificationsOpen}
                >
                  <Icon name="bell" size={16} />
                  <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-coral ring-2 ring-white" />
                </button>

                {notificationsOpen ? (
                  <div className="absolute right-0 top-[calc(100%+8px)] w-[280px] overflow-hidden rounded-2xl border border-line bg-white shadow-[0_24px_60px_-25px_rgba(11,47,74,.35)]">
                    <div className="flex items-center justify-between border-b border-line px-4 py-3">
                      <p className="text-[13px] font-extrabold text-navy">
                        Notificaciones
                      </p>
                      <span className="rounded-full bg-coral-soft px-2 py-0.5 text-[11px] font-bold text-coral">
                        3 nuevas
                      </span>
                    </div>
                    <div className="divide-y divide-line">
                      {[
                        {
                          icon: "alert" as const,
                          title: "Stock bajo",
                          text: "3 productos necesitan reposición.",
                          time: "Hace 10 min",
                          tone: "bg-amber-50 text-amber-600",
                        },
                        {
                          icon: "bag" as const,
                          title: "Nuevo pedido recibido",
                          text: "Pedido SM-1048 por $48.70.",
                          time: "Hace 28 min",
                          tone: "bg-brand-soft text-brand",
                        },
                        {
                          icon: "user" as const,
                          title: "Nuevo cliente registrado",
                          text: "Andrea Molina creó su cuenta.",
                          time: "Hace 1 h",
                          tone: "bg-[#eef0fd] text-[#6575db]",
                        },
                      ].map((notification) => (
                        <div
                          key={notification.title}
                          className="flex gap-2.5 px-4 py-3"
                        >
                          <span
                            className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${notification.tone}`}
                          >
                            <Icon name={notification.icon} size={14} />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[12.5px] font-extrabold text-navy">
                              {notification.title}
                            </p>
                            <p className="mt-0.5 text-[11.5px] leading-4 text-muted">
                              {notification.text}
                            </p>
                            <p className="mt-1 text-[10.5px] text-muted/60">
                              {notification.time}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <Link
                      href="/admin/inventario"
                      onClick={() => setNotificationsOpen(false)}
                      className="block bg-mist px-4 py-2.5 text-center text-[11.5px] font-extrabold text-navy transition hover:text-brand"
                    >
                      Ver todas las notificaciones
                    </Link>
                  </div>
                ) : null}
              </div>

              <div className="flex items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-2.5">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-navy text-[11.5px] font-extrabold text-white">
                  {user ? initials(user.name) : "JC"}
                </span>
                <div className="hidden sm:block">
                  <p className="text-[11.5px] font-extrabold leading-tight text-navy">
                    {user?.name.split(" ").slice(0, 2).join(" ") ?? "Julio César"}
                  </p>
                  <p className="text-[10px] text-muted">
                    {user?.role ?? "Administrador"}
                  </p>
                </div>
                <Icon
                  name="chevron-down"
                  size={10}
                  className="hidden text-muted sm:block"
                />
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-7">{children}</main>

        <footer className="flex flex-col items-center justify-between gap-1.5 border-t border-line/70 px-5 py-4 text-[11px] text-muted sm:flex-row lg:px-7">
          <p>© 2026 Farmacia San Melvin · Panel administrativo</p>
          <p className="flex items-center gap-1">
            Hecho con cuidado para un mejor bienestar
            <Icon name="heart" size={9} className="text-coral" filled />
          </p>
        </footer>
      </div>
    </div>
  );
}
