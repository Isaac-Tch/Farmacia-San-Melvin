"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import { Icon } from "@/components/ui/icons";
import { formatPrice, slugify } from "@/lib/format";
import type { Category, Product } from "@/lib/types";

type AdminProductsProps = {
  products: Product[];
  categories: Category[];
  initialQuery: string;
  isDemo: boolean;
};

type StockFilter = "todos" | "disponible" | "bajo" | "agotado";
type SortKey = "recientes" | "nombre" | "precio-mayor" | "precio-menor" | "stock";
type ImageSourceTab = "upload" | "url" | "pixabay";

type PixabayPhoto = {
  id: number;
  alt: string;
  url: string;
};

type SavedProductRow = {
  id_producto: number;
  nombre: string;
  slug: string;
  descripcion: string | null;
  imagen_url: string | null;
  precio: number | string;
  existencia: number;
  existencia_minima: number;
  id_categoria: number;
};

const PAGE_SIZE = 8;

const stockFilters: { key: StockFilter; label: string }[] = [
  { key: "todos", label: "Todos" },
  { key: "disponible", label: "En stock" },
  { key: "bajo", label: "Stock bajo" },
  { key: "agotado", label: "Agotados" },
];

function stockState(product: Product) {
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
    label: "Disponible",
    className: "bg-mint text-brand-deep",
    dot: "bg-brand",
    bar: "bg-brand/70",
  };
}

export function AdminProducts({
  products,
  categories,
  initialQuery,
  isDemo,
}: AdminProductsProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [items, setItems] = useState<Product[]>(products);
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState("todas");
  const [stock, setStock] = useState<StockFilter>("todos");
  const [sort, setSort] = useState<SortKey>("recientes");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [imageTab, setImageTab] = useState<ImageSourceTab>("upload");

  const [form, setForm] = useState({
    name: "",
    category: categories[0]?.name ?? "",
    price: "",
    stock: "",
    minStock: "8",
    description: "",
    image: "",
  });

  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [syncingPixabay, setSyncingPixabay] = useState(false);
  const [pixabayQuery, setPixabayQuery] = useState("");
  const [pixabayPhotos, setPixabayPhotos] = useState<PixabayPhoto[]>([]);
  const [searchingPixabay, setSearchingPixabay] = useState(false);

  const [formError, setFormError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setModalOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [modalOpen]);

  useEffect(() => {
    if (!deleteTarget) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !deleting) setDeleteTarget(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [deleteTarget, deleting]);


  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const result = items.filter((product) => {
      const matchesTerm =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term) ||
        product.slug.includes(term);
      const matchesCategory =
        category === "todas" || product.category === category;
      const matchesStock =
        stock === "todos" ||
        (stock === "disponible" && product.stock > product.minStock) ||
        (stock === "bajo" &&
          product.stock > 0 &&
          product.stock <= product.minStock) ||
        (stock === "agotado" && product.stock <= 0);

      return matchesTerm && matchesCategory && matchesStock;
    });

    return result.sort((a, b) => {
      if (sort === "nombre") return a.name.localeCompare(b.name, "es");
      if (sort === "precio-mayor") return b.price - a.price;
      if (sort === "precio-menor") return a.price - b.price;
      if (sort === "stock") return a.stock - b.stock;
      return b.id - a.id;
    });
  }, [items, query, category, stock, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const lowStockCount = items.filter(
    (product) => product.stock > 0 && product.stock <= product.minStock,
  ).length;
  const outOfStock = items.filter((product) => product.stock <= 0).length;
  const inventoryValue = items.reduce(
    (sum, product) => sum + product.stock * product.price,
    0,
  );

  const clearFilters = () => {
    setQuery("");
    setCategory("todas");
    setStock("todos");
    setSort("recientes");
    setPage(1);
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm({
      name: "",
      category: categories[0]?.name ?? "",
      price: "",
      stock: "",
      minStock: "8",
      description: "",
      image: "",
    });
    setImageTab("upload");
    setPixabayQuery("");
    setPixabayPhotos([]);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
      minStock: String(product.minStock),
      description: product.description,
      image: product.image,
    });
    setImageTab("url");
    setPixabayQuery(product.name);
    setPixabayPhotos([]);
    setFormError(null);
    setModalOpen(true);
  };

  const handleFileUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setFormError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json()) as {
        url?: string;
        message?: string;
      };

      if (!response.ok || !data.url) {
        throw new Error(data.message ?? "No se pudo subir la imagen.");
      }

      setForm((current) => ({ ...current, image: data.url ?? "" }));
      setToast("Imagen subida al bucket de Supabase.");
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al subir el archivo.",
      );
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const searchPixabayPhotos = async () => {
    const term = pixabayQuery.trim() || form.name.trim() || "pharmacy medicine";
    setSearchingPixabay(true);
    setFormError(null);

    try {
      const response = await fetch(
        `/api/admin/sync-pixabay?q=${encodeURIComponent(term)}`,
      );
      const data = (await response.json()) as {
        photos?: PixabayPhoto[];
        message?: string;
      };

      if (!response.ok) {
        throw new Error(data.message ?? "No se pudo buscar en Pixabay.");
      }

      setPixabayPhotos(data.photos ?? []);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Error al consultar imágenes en Pixabay.",
      );
    } finally {
      setSearchingPixabay(false);
    }
  };

  const syncAllPixabay = async () => {
    setSyncingPixabay(true);
    try {
      const response = await fetch("/api/admin/sync-pixabay", {
        method: "POST",
      });
      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(data.message ?? "No se pudieron sincronizar las fotos.");
      }

      setToast(data.message ?? "Catálogo sincronizado con Pixabay.");
      router.refresh();
    } catch (error) {
      setToast(
        error instanceof Error
          ? error.message
          : "Error al sincronizar con Pixabay.",
      );
    } finally {
      setSyncingPixabay(false);
    }
  };

  const exportCsv = () => {
    const rows = [
      [
        "ID",
        "Producto",
        "Categoría",
        "Slug",
        "Precio",
        "Stock",
        "Stock mínimo",
        "Estado",
      ],
      ...filtered.map((product) => [
        product.id,
        product.name,
        product.category,
        product.slug,
        product.price.toFixed(2),
        product.stock,
        product.minStock,
        stockState(product).label,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row
          .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\r\n");
    const blob = new Blob([`\uFEFF${csv}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `productos-san-melvin-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setToast(`${filtered.length} productos exportados a CSV.`);
  };

  const submitProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const price = Number(form.price);
    const stockValue = Number(form.stock);
    const minStock = Number(form.minStock);

    if (!form.name.trim() || !form.price || form.stock === "") {
      setFormError("Completa el nombre, el precio y la existencia.");
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setFormError("El precio debe ser un número mayor a cero.");
      return;
    }
    if (!Number.isFinite(stockValue) || stockValue < 0) {
      setFormError("La existencia no puede ser negativa.");
      return;
    }

    const selectedCategory =
      categories.find((item) => item.name === form.category) ?? categories[0];
    const finalImage =
      form.image.trim() || selectedCategory?.image || "/products/p1.jpg";

    setSavingProduct(true);
    setFormError(null);

    try {
      const isEditing = editingProduct !== null;
      const response = await fetch("/api/admin/productos", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingProduct?.id,
          name: form.name.trim(),
          categoryId: selectedCategory?.id ?? 1,
          price,
          stock: Math.round(stockValue),
          minStock: Number.isFinite(minStock)
            ? Math.max(0, Math.round(minStock))
            : 8,
          description:
            form.description.trim() ||
            "Producto disponible en Farmacia San Melvin.",
          image: finalImage,
        }),
      });

      const data = (await response.json()) as {
        message?: string;
        product?: SavedProductRow;
      };

      if (!response.ok || !data.product) {
        throw new Error(data.message ?? "No se pudo guardar el producto.");
      }

      const saved = data.product;
      const mappedProduct: Product = {
        id: Number(saved.id_producto),
        name: saved.nombre,
        slug: saved.slug || slugify(saved.nombre),
        description:
          saved.descripcion ?? "Producto disponible en Farmacia San Melvin.",
        image: saved.imagen_url || finalImage,
        price: Number(saved.precio),
        stock: Number(saved.existencia),
        minStock: Number(saved.existencia_minima),
        categoryId: Number(saved.id_categoria),
        category: selectedCategory?.name ?? "Medicamentos",
        categorySlug: selectedCategory?.slug ?? "medicamentos",
        rating: editingProduct?.rating ?? 0,
        reviewCount: editingProduct?.reviewCount ?? 0,
        isNew: !isEditing,
      };

      if (isEditing) {
        setItems((current) =>
          current.map((item) =>
            item.id === mappedProduct.id ? mappedProduct : item,
          ),
        );
        setToast("Producto actualizado correctamente en Supabase.");
      } else {
        setItems((current) => [mappedProduct, ...current]);
        setPage(1);
        setToast("Producto creado y guardado en Supabase.");
      }

      setModalOpen(false);
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al guardar los cambios.",
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;

    if (isDemo) {
      setItems((current) =>
        current.filter((product) => product.id !== deleteTarget.id),
      );
      setToast(`${deleteTarget.name} eliminado en esta sesión demo.`);
      setDeleteTarget(null);
      return;
    }

    setDeleting(true);
    setDeleteError(null);
    try {
      const response = await fetch(
        `/api/admin/productos?id=${deleteTarget.id}`,
        { method: "DELETE" },
      );
      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(data.message ?? "No se pudo eliminar el producto.");
      }

      setItems((current) =>
        current.filter((product) => product.id !== deleteTarget.id),
      );
      setToast(data.message ?? "Producto eliminado correctamente.");
      setDeleteTarget(null);
      router.refresh();
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al eliminar el producto.",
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
              <span className="rounded-full bg-amber-50 px-2 py-1 text-[11px] font-extrabold text-amber-700">
                Modo local
              </span>
            ) : null}
          </div>
          <h1 className="mt-2 font-display text-[clamp(1.65rem,2.8vw,2.15rem)] font-semibold leading-tight tracking-[-0.04em] text-navy">
            Productos
          </h1>
          <p className="mt-1 max-w-lg text-[13.5px] leading-5 text-muted">
            Administra el catálogo, imágenes, precios y disponibilidad de tu
            farmacia en línea.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={syncAllPixabay}
            disabled={syncingPixabay}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-brand/30 bg-brand-soft/60 px-3 text-[12px] font-extrabold text-brand transition hover:bg-brand-soft disabled:opacity-50"
          >
            <Icon name="sparkles" size={13} />
            {syncingPixabay ? "Sincronizando..." : "Sincronizar fotos Pixabay"}
          </button>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-[12px] font-bold text-navy transition hover:border-brand/30 hover:text-brand"
          >
            <Icon name="download" size={13} />
            Exportar CSV
          </button>
          <Link
            href="/productos"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-[12px] font-bold text-navy transition hover:border-brand/30 hover:text-brand"
          >
            <Icon name="external" size={13} />
            Ver tienda
          </Link>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-3.5 text-[12px] font-extrabold text-white shadow-[0_10px_20px_-12px_rgba(15,118,110,.7)] transition hover:bg-brand-dark"
          >
            <Icon name="plus" size={13} />
            Nuevo producto
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {
            label: "Total productos",
            value: String(items.length),
            helper: `${categories.length} categorías activas`,
            icon: "pill" as const,
            tone: "bg-brand-soft text-brand",
          },
          {
            label: "Disponibles",
            value: String(items.length - lowStockCount - outOfStock),
            helper: "listos para la venta",
            icon: "check-circle" as const,
            tone: "bg-mint text-brand-deep",
          },
          {
            label: "Stock bajo",
            value: String(lowStockCount),
            helper: `${outOfStock} productos agotados`,
            icon: "alert" as const,
            tone: "bg-amber-50 text-amber-700",
          },
          {
            label: "Valor del inventario",
            value: `$${inventoryValue.toLocaleString("es-SV", {
              maximumFractionDigits: 0,
            })}`,
            helper: "a precio de venta",
            icon: "boxes" as const,
            tone: "bg-[#eef0fd] text-[#6575db]",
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

      <section className="rounded-2xl border border-line bg-white shadow-[0_2px_10px_rgba(11,47,74,0.025)]">
        <div className="flex flex-col gap-3 p-3.5 sm:p-4">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex gap-1 overflow-x-auto rounded-full bg-[#f3f7f7] p-1 no-scrollbar">
              {stockFilters.map((filter) => {
                const count =
                  filter.key === "todos"
                    ? items.length
                    : filter.key === "disponible"
                      ? items.filter(
                          (product) => product.stock > product.minStock,
                        ).length
                      : filter.key === "bajo"
                        ? lowStockCount
                        : outOfStock;
                return (
                  <button
                    key={filter.key}
                    type="button"
                    onClick={() => {
                      setStock(filter.key);
                      setPage(1);
                    }}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-bold transition ${
                      stock === filter.key
                        ? "bg-white text-navy shadow-sm"
                        : "text-muted hover:text-navy"
                    }`}
                  >
                    {filter.label}
                    <span
                      className={`rounded-full px-1.5 text-[10px] ${
                        stock === filter.key
                          ? "bg-brand-soft text-brand"
                          : "bg-white/70 text-muted"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label className="relative block">
                <span className="sr-only">Buscar producto</span>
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
                  placeholder="Buscar por nombre o categoría..."
                  className="h-9 w-full rounded-lg border border-line bg-[#fafcfb] pl-9 pr-3 text-[12px] font-medium text-navy outline-none transition placeholder:text-muted/60 focus:border-brand/30 focus:bg-white focus:ring-4 focus:ring-brand/5 sm:w-52.5"
                />
              </label>

              <select
                value={category}
                onChange={(event) => {
                  setCategory(event.target.value);
                  setPage(1);
                }}
                aria-label="Filtrar por categoría"
                className="h-9 rounded-lg border border-line bg-[#fafcfb] px-2.5 text-[12px] font-semibold text-navy outline-none transition focus:border-brand/30"
              >
                <option value="todas">Todas las categorías</option>
                {categories.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>

              <select
                value={sort}
                onChange={(event) => {
                  setSort(event.target.value as SortKey);
                  setPage(1);
                }}
                aria-label="Ordenar productos"
                className="h-9 rounded-lg border border-line bg-[#fafcfb] px-2.5 text-[12px] font-semibold text-navy outline-none transition focus:border-brand/30"
              >
                <option value="recientes">Más recientes</option>
                <option value="nombre">Nombre A-Z</option>
                <option value="precio-mayor">Precio: mayor</option>
                <option value="precio-menor">Precio: menor</option>
                <option value="stock">Menor stock</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-line/70">
            <table className="w-full min-w-190 border-collapse text-left">
              <thead>
                <tr className="border-b border-line/70 bg-[#fafcfb] text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-muted">
                  <th className="px-4 py-2.5">Producto</th>
                  <th className="px-3 py-2.5">Categoría</th>
                  <th className="px-3 py-2.5">Precio</th>
                  <th className="px-3 py-2.5">Inventario</th>
                  <th className="px-3 py-2.5">Estado</th>
                  <th className="px-4 py-2.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {pageItems.map((product) => {
                  const state = stockState(product);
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
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-sand">
                            <Image
                              src={product.image}
                              alt=""
                              fill
                              sizes="36px"
                              className="object-cover transition duration-500 group-hover:scale-105"
                            />
                          </span>
                          <div className="min-w-0">
                            <p className="max-w-62.5 truncate text-[12.5px] font-bold text-navy">
                              {product.name}
                            </p>
                            <div className="mt-0.5 flex items-center gap-1.5">
                              <span className="text-[10px] text-muted">
                                #{String(product.id).padStart(3, "0")}
                              </span>
                              {product.badge ? (
                                <span className="rounded-full bg-coral-soft px-1.5 py-0.5 text-[9.5px] font-extrabold text-coral">
                                  {product.badge}
                                </span>
                              ) : product.isNew ? (
                                <span className="rounded-full bg-brand-soft px-1.5 py-0.5 text-[9.5px] font-extrabold text-brand">
                                  Nuevo
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="inline-flex rounded-md bg-mist px-2 py-1 text-[10.5px] font-bold text-navy/70">
                          {product.category}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="text-[12px] font-extrabold text-navy">
                          {formatPrice(product.price)}
                        </p>
                        {product.oldPrice ? (
                          <p className="mt-0.5 text-[10px] text-muted line-through">
                            {formatPrice(product.oldPrice)}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="w-21.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11.5px] font-bold text-navy">
                              {product.stock} u.
                            </span>
                            <span className="text-[9.5px] text-muted">
                              mín. {product.minStock}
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
                      <td className="px-3 py-2.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-extrabold ${state.className}`}
                        >
                          <span className={`h-1 w-1 rounded-full ${state.dot}`} />
                          {state.label}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/productos/${product.slug}`}
                            className="grid h-7 w-7 place-items-center rounded-lg text-muted transition hover:bg-brand-soft hover:text-brand"
                            aria-label={`Ver ${product.name} en la tienda`}
                            title="Ver en la tienda"
                          >
                            <Icon name="eye" size={13} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-bold text-navy/80 transition hover:bg-[#eef0fd] hover:text-[#6575db]"
                            aria-label={`Editar ${product.name}`}
                            title="Editar producto e imagen"
                          >
                            <Icon name="edit" size={12} />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError(null);
                              setDeleteTarget(product);
                            }}
                            className="grid h-7 w-7 place-items-center rounded-lg text-muted transition hover:bg-coral-soft hover:text-coral"
                            aria-label={`Eliminar ${product.name}`}
                            title="Eliminar producto"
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

            {pageItems.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-mist text-muted">
                  <Icon name="search" size={18} />
                </span>
                <p className="text-[13px] font-extrabold text-navy">
                  No encontramos productos
                </p>
                <p className="max-w-xs text-[11.5px] leading-4 text-muted">
                  Prueba con otro término o limpia los filtros para ver todo el
                  catálogo.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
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
              productos
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={currentPage <= 1}
                className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-white text-navy transition hover:border-brand/30 hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Página anterior"
              >
                <Icon name="chevron-left" size={12} />
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1)
                .slice(Math.max(0, currentPage - 3), currentPage + 2)
                .map((pageNumber) => (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => setPage(pageNumber)}
                    aria-current={pageNumber === currentPage ? "page" : undefined}
                    className={`h-7 min-w-7 rounded-lg text-[11px] font-bold transition ${
                      pageNumber === currentPage
                        ? "bg-navy text-white"
                        : "border border-line bg-white text-navy hover:border-brand/30 hover:text-brand"
                    }`}
                  >
                    {pageNumber}
                  </button>
                ))}
              <button
                type="button"
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={currentPage >= totalPages}
                className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-white text-navy transition hover:border-brand/30 hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Página siguiente"
              >
                <Icon name="chevron-right" size={12} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {modalOpen ? (
        <div className="fixed inset-0 z-80 flex items-end justify-center sm:items-center">
          <button
            type="button"
            onClick={() => setModalOpen(false)}
            className="absolute inset-0 bg-navy/45 backdrop-blur-[2px]"
            aria-label="Cerrar formulario"
          />
          <div className="relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:max-w-xl sm:rounded-3xl sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-1 text-[10.5px] font-extrabold uppercase tracking-wider text-brand">
                  <Icon name={editingProduct ? "edit" : "plus"} size={9} />
                  {editingProduct
                    ? `Editando #${String(editingProduct.id).padStart(3, "0")}`
                    : "Nuevo producto"}
                </span>
                <h2 className="mt-2 font-display text-xl font-semibold tracking-tight text-navy">
                  {editingProduct
                    ? "Modificar producto e imagen"
                    : "Agregar al catálogo"}
                </h2>
                <p className="mt-1 text-[12px] leading-4 text-muted">
                  Los cambios se guardan directamente en tu base de datos de
                  Supabase.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line text-muted transition hover:bg-mist hover:text-navy"
                aria-label="Cerrar"
              >
                <Icon name="close" size={15} />
              </button>
            </div>

            <form onSubmit={submitProduct} className="mt-4 space-y-3.5">
              <div className="rounded-2xl border border-line bg-mist/40 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-navy">
                    Imagen del producto
                  </span>
                  <div className="flex rounded-lg bg-white p-0.5 shadow-xs">
                    {[
                      { key: "upload" as const, label: "Subir archivo" },
                      { key: "url" as const, label: "Pegar URL" },
                      { key: "pixabay" as const, label: "Buscar en Pixabay" },
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setImageTab(tab.key)}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition ${
                          imageTab === tab.key
                            ? "bg-navy text-white"
                            : "text-muted hover:text-navy"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-3 flex items-start gap-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={form.image.trim() || "/products/p1.jpg"}
                      alt="Vista previa"
                      onError={(event) => {
                        event.currentTarget.src = "/products/p1.jpg";
                      }}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    {imageTab === "upload" ? (
                      <div>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={uploadingImage}
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-dashed border-brand/50 bg-white px-3 text-[12px] font-bold text-brand transition hover:bg-brand-soft/40 disabled:opacity-50"
                        >
                          <Icon name="plus" size={12} />
                          {uploadingImage
                            ? "Subiendo a Supabase..."
                            : "Seleccionar imagen (JPG, PNG, WEBP)"}
                        </button>
                        <p className="mt-1.5 text-[10.5px] text-muted">
                          Se guarda en tu bucket público{" "}
                          <span className="font-bold text-navy">productos</span>{" "}
                          (máx. 5 MB).
                        </p>
                      </div>
                    ) : null}

                    {imageTab === "url" ? (
                      <div>
                        <input
                          type="url"
                          value={form.image}
                          onChange={(event) =>
                            setForm((current) => ({
                              ...current,
                              image: event.target.value,
                            }))
                          }
                          placeholder="https://cdn.pixabay.com/..."
                          className="field min-h-9! rounded-lg! bg-white! py-1.5! text-[12.5px]!"
                        />
                        <p className="mt-1 text-[10.5px] text-muted">
                          Pega el enlace directo de cualquier imagen HTTPS.
                        </p>
                      </div>
                    ) : null}

                    {imageTab === "pixabay" ? (
                      <div>
                        <div className="flex gap-1.5">
                          <input
                            value={pixabayQuery}
                            onChange={(event) =>
                              setPixabayQuery(event.target.value)
                            }
                            placeholder="Ej. vitamin c, medicine, cream..."
                            className="field min-h-8! rounded-lg! bg-white! py-1! text-[12.5px]!"
                          />
                          <button
                            type="button"
                            onClick={searchPixabayPhotos}
                            disabled={searchingPixabay}
                            className="shrink-0 rounded-lg bg-navy px-3 text-[11.5px] font-bold text-white transition hover:bg-brand disabled:opacity-50"
                          >
                            {searchingPixabay ? "..." : "Buscar"}
                          </button>
                        </div>
                        {pixabayPhotos.length > 0 ? (
                          <div className="mt-2 grid grid-cols-6 gap-1.5">
                            {pixabayPhotos.map((photo) => (
                              <button
                                key={photo.id}
                                type="button"
                                onClick={() =>
                                  setForm((current) => ({
                                    ...current,
                                    image: photo.url,
                                  }))
                                }
                                className={`relative aspect-square overflow-hidden rounded-lg border-2 transition ${
                                  form.image === photo.url
                                    ? "border-brand ring-2 ring-brand/30"
                                    : "border-transparent hover:border-brand/50"
                                }`}
                                title={photo.alt}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={photo.url}
                                  alt={photo.alt}
                                  className="h-full w-full object-cover"
                                />
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className="mt-1 text-[10.5px] text-muted">
                            Busca una palabra clave en inglés para mejores
                            resultados.
                          </p>
                        )}
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>

              <label className="block">
                <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wider text-muted">
                  Nombre del producto *
                </span>
                <input
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder="Ej. Vitamina C 500 mg × 30"
                  className="field min-h-9! rounded-lg! py-2! text-[13px]!"
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wider text-muted">
                    Categoría
                  </span>
                  <select
                    value={form.category}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        category: event.target.value,
                      }))
                    }
                    className="field min-h-9! rounded-lg! py-2! text-[13px]!"
                  >
                    {categories.map((item) => (
                      <option key={item.id} value={item.name}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wider text-muted">
                    Precio de venta *
                  </span>
                  <input
                    value={form.price}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        price: event.target.value,
                      }))
                    }
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    className="field min-h-9! rounded-lg! py-2! text-[13px]!"
                  />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wider text-muted">
                    Existencia *
                  </span>
                  <input
                    value={form.stock}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        stock: event.target.value,
                      }))
                    }
                    type="number"
                    min="0"
                    step="1"
                    placeholder="0"
                    className="field min-h-9! rounded-lg! py-2! text-[13px]!"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wider text-muted">
                    Stock mínimo
                  </span>
                  <input
                    value={form.minStock}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        minStock: event.target.value,
                      }))
                    }
                    type="number"
                    min="0"
                    step="1"
                    className="field min-h-9! rounded-lg! py-2! text-[13px]!"
                  />
                </label>
              </div>

              <label className="block">
                <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wider text-muted">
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
                  rows={2}
                  placeholder="Breve descripción del producto..."
                  className="field min-h-9! resize-none rounded-lg! py-2! text-[13px]!"
                />
              </label>

              {formError ? (
                <p className="flex items-center gap-1.5 rounded-lg bg-coral-soft px-2.5 py-2 text-[11.5px] font-semibold text-coral">
                  <Icon name="alert" size={11} />
                  {formError}
                </p>
              ) : null}

              <div className="flex items-center justify-end gap-2 border-t border-line/70 pt-3.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-9 rounded-xl border border-line px-4 text-[12px] font-bold text-navy transition hover:bg-mist"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingProduct || uploadingImage}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-4 text-[12px] font-extrabold text-white transition hover:bg-brand-dark disabled:opacity-50"
                >
                  <Icon name="check" size={12} />
                  {savingProduct
                    ? "Guardando..."
                    : editingProduct
                      ? "Actualizar producto"
                      : "Guardar producto"}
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
                  Eliminar producto
                </h2>
                <p className="mt-1 text-[14px] leading-5 text-muted">
                  ¿Seguro que deseas eliminar{" "}
                  <span className="font-extrabold text-navy">
                    {deleteTarget.name}
                  </span>
                  ? Esta acción no se puede deshacer.
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#fafcfb] p-3">
              <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-sand">
                <Image
                  src={deleteTarget.image}
                  alt=""
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </span>
              <div className="min-w-0">
                <p className="line-clamp-2 text-[14px] font-bold text-navy">
                  {deleteTarget.name}
                </p>
                <p className="mt-0.5 text-[12px] text-muted">
                  {deleteTarget.category} · {formatPrice(deleteTarget.price)} ·{" "}
                  {deleteTarget.stock} u.
                </p>
              </div>
            </div>

            <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[13px] leading-4 text-amber-800">
              Los productos con ventas registradas no pueden eliminarse para
              conservar el historial. En ese caso puedes dejarlo agotado o
              editarlo.
            </p>

            {deleteError ? (
              <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-coral-soft px-3 py-2 text-[13px] font-semibold leading-4 text-coral">
                <Icon name="alert" size={12} className="mt-0.5 shrink-0" />
                {deleteError}
              </p>
            ) : null}

            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="h-9 rounded-xl bg-mist px-4 text-[13px] font-bold text-navy transition hover:bg-[#e9efed] disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-coral px-4 text-[13px] font-extrabold text-white transition hover:bg-[#d94d67] disabled:opacity-60"
              >
                <Icon name="trash" size={12} />
                {deleting ? "Eliminando..." : "Eliminar producto"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {toast ? (
        <div className="fixed bottom-5 right-5 z-90 flex max-w-85 animate-toast items-start gap-2.5 rounded-2xl bg-navy px-4 py-3 text-white shadow-[0_20px_50px_-20px_rgba(11,47,74,.7)]">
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
