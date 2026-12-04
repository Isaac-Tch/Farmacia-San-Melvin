import { cache } from "react";

import { demoCategories, demoOrders, demoProducts } from "@/lib/data/demo";
import { slugify } from "@/lib/format";
import { getSupabase, getSupabaseAdmin } from "@/lib/supabase";
import type {
  Category,
  Order,
  OrderLine,
  OrderStatus,
  PaymentStatus,
  Product,
  Review,
  StockAlert,
} from "@/lib/types";

type CategoryRow = {
  id_categoria: number;
  nombrecategoria: string;
  descripcion: string | null;
  estado?: boolean | null;
};

type ProductRow = {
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

type SaleDetailRow = {
  cantidad: number;
  precio?: number | string | null;
  subtotal?: number | string | null;
  producto?:
    | {
        id_producto?: number;
        nombre: string;
        id_categoria?: number | null;
        categoria?:
          | { nombrecategoria: string }
          | { nombrecategoria: string }[]
          | null;
      }
    | {
        id_producto?: number;
        nombre: string;
        id_categoria?: number | null;
        categoria?:
          | { nombrecategoria: string }
          | { nombrecategoria: string }[]
          | null;
      }[]
    | null;
};

type SaleRow = {
  id_ventas: number;
  fechaventa: string;
  total: number | string;
  estado: string | null;
  direccion_entrega: string | null;
  usuarios?: { nombre: string; correo: string } | { nombre: string; correo: string }[] | null;
  pagos?:
    | { metodopago: string; estado?: string | null }
    | { metodopago: string; estado?: string | null }[]
    | null;
  detalle_venta?: SaleDetailRow | SaleDetailRow[] | null;
};

type StockAlertRow = {
  id_alerta: number;
  id_producto: number;
  existencia_actual: number;
  existencia_minima: number;
  fecha_alerta: string;
  estado: string | null;
  productos?:
    | {
        nombre: string;
        imagen_url: string | null;
        existencia: number;
        existencia_minima: number;
      }
    | {
        nombre: string;
        imagen_url: string | null;
        existencia: number;
        existencia_minima: number;
      }[]
    | null;
};

type ReviewRow = {
  id_resena: number;
  id_producto: number;
  id_usuario: number;
  calificacion: number;
  comentario: string | null;
  fecha_creacion: string;
  usuarios?: { nombre: string } | { nombre: string }[] | null;
  productos?: { nombre: string; slug: string } | { nombre: string; slug: string }[] | null;
};

function relationValue<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export type CatalogResult = {
  products: Product[];
  categories: Category[];
  isDemo: boolean;
};

const categoryImageFallbacks: Record<string, string> = {
  medicamentos: "/products/p1.jpg",
  vitaminas: "/products/p7.jpg",
  dermocosmetica: "/products/p5.jpg",
  "cuidado-personal": "/products/p6-new.jpg",
  "botiquin-salud": "/products/p10.jpg",
  ofertas: "/products/p12.jpg",
};

function numberValue(value: number | string | null | undefined) {
  return Number(value ?? 0);
}

function resolveProductImage(imagenUrl: string | null, categorySlug: string) {
  if (imagenUrl && !imagenUrl.startsWith("/productos/")) {
    return imagenUrl;
  }
  return categoryImageFallbacks[categorySlug] || "/products/p1.jpg";
}

function withoutReviews(products: Product[]) {
  return products.map((product) => ({
    ...product,
    rating: 0,
    reviewCount: 0,
  }));
}

async function loadReviews(): Promise<Review[]> {
  const supabase = getSupabaseAdmin() ?? getSupabase();
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from("resena")
      .select(
        "id_resena,id_producto,id_usuario,calificacion,comentario,fecha_creacion,usuarios:usuario(nombre),productos:producto(nombre,slug)",
      )
      .eq("estado", true)
      .order("fecha_creacion", { ascending: false })
      .limit(500);

    if (error || !data?.length) return [];

    return (data as unknown as ReviewRow[])
      .map((row) => {
        const user = relationValue(row.usuarios);
        const product = relationValue(row.productos);

        return {
          id: Number(row.id_resena),
          productId: Number(row.id_producto),
          productName: product?.nombre ?? "Producto San Melvin",
          productSlug: product?.slug ?? "",
          userId: Number(row.id_usuario),
          userName: user?.nombre?.trim() ?? "",
          rating: Number(row.calificacion),
          comment: row.comentario?.trim() ?? "",
          date: row.fecha_creacion,
        };
      })
      .filter((review) => review.userName && review.comment);
  } catch {
    return [];
  }
}

export const getReviews = cache(loadReviews);

export async function getProductReviews(productId: number) {
  const reviews = await getReviews();
  return reviews.filter((review) => review.productId === productId);
}

export async function getLatestReviews(limit = 3) {
  const reviews = await getReviews();
  return reviews.slice(0, limit);
}

function mapProducts(
  rows: ProductRow[],
  categories: Category[],
  reviews: Review[],
): Product[] {
  const stats = new Map<number, { total: number; count: number }>();

  for (const review of reviews) {
    const current = stats.get(review.productId) ?? { total: 0, count: 0 };
    current.total += review.rating;
    current.count += 1;
    stats.set(review.productId, current);
  }

  return rows.map((row) => {
    const category = categories.find((item) => item.id === row.id_categoria);
    const slug = category?.slug ?? slugify(`categoria ${row.id_categoria}`);
    const reviewStats = stats.get(row.id_producto);

    return {
      id: row.id_producto,
      name: row.nombre,
      slug: row.slug,
      description: row.descripcion ?? "Producto disponible en Farmacia San Melvin.",
      image: resolveProductImage(row.imagen_url, slug),
      price: numberValue(row.precio),
      stock: Number(row.existencia),
      minStock: Number(row.existencia_minima),
      categoryId: row.id_categoria,
      category: category?.name ?? "Salud",
      categorySlug: slug,
      rating: reviewStats
        ? Number((reviewStats.total / reviewStats.count).toFixed(1))
        : 0,
      reviewCount: reviewStats?.count ?? 0,
    };
  });
}

async function loadCatalog(): Promise<CatalogResult> {
  const supabase = getSupabase();

  if (!supabase) {
    return {
      products: withoutReviews(demoProducts),
      categories: demoCategories,
      isDemo: true,
    };
  }

  try {
    const [productsResponse, categoriesResponse, reviews] = await Promise.all([
      supabase
        .from("producto")
        .select(
          "id_producto,nombre,slug,descripcion,imagen_url,precio,existencia,existencia_minima,id_categoria",
        )
        .order("id_producto", { ascending: true })
        .limit(200),
      supabase
        .from("categoria")
        .select("id_categoria,nombrecategoria,descripcion")
        .eq("estado", true)
        .order("id_categoria", { ascending: true }),
      getReviews(),
    ]);

    if (productsResponse.error || !productsResponse.data?.length) {
      return {
        products: withoutReviews(demoProducts),
        categories: demoCategories,
        isDemo: true,
      };
    }

    const rawCategories = (categoriesResponse.data ?? []) as CategoryRow[];
    const dbCategories: Category[] = rawCategories.map((row) => {
      const slug = slugify(row.nombrecategoria);
      const firstProductImage = (productsResponse.data as ProductRow[]).find(
        (product) => product.id_categoria === row.id_categoria,
      )?.imagen_url ?? null;

      return {
        id: row.id_categoria,
        name: row.nombrecategoria,
        slug,
        description: row.descripcion ?? "Cuidado y bienestar para toda la familia.",
        image: resolveProductImage(firstProductImage, slug),
      };
    });

    const normalizedCategories = dbCategories.length
      ? dbCategories
      : demoCategories;

    return {
      products: mapProducts(
        productsResponse.data as ProductRow[],
        normalizedCategories,
        reviews,
      ),
      categories: normalizedCategories,
      isDemo: false,
    };
  } catch {
    return {
      products: withoutReviews(demoProducts),
      categories: demoCategories,
      isDemo: true,
    };
  }
}

export const getCatalog = cache(loadCatalog);

export async function getProductBySlug(slug: string) {
  const { products, categories } = await getCatalog();
  const product = products.find((item) => item.slug === slug);

  if (!product) return null;

  const related = products
    .filter(
      (item) =>
        item.categoryId === product.categoryId && item.id !== product.id,
    )
    .slice(0, 4);

  return {
    product,
    related:
      related.length > 0
        ? related
        : products.filter((item) => item.id !== product.id).slice(0, 4),
    categories,
  };
}

export async function getFeaturedProducts(limit = 8) {
  const { products, isDemo } = await getCatalog();
  return { products: products.slice(0, limit), isDemo };
}

export function normalizeOrderStatus(
  status: string | null | undefined,
): OrderStatus {
  const normalized = (status ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (
    [
      "completada",
      "completado",
      "completed",
      "entregado",
      "entregada",
      "delivered",
      "enviado",
      "enviada",
      "shipped",
      "pagado",
      "pagada",
    ].includes(normalized)
  ) {
    return "Completada";
  }

  return "Pendiente";
}

export function normalizePaymentStatus(
  status: string | null | undefined,
): PaymentStatus {
  const normalized = (status ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  return [
    "completado",
    "completada",
    "completed",
    "pagado",
    "pagada",
    "aprobado",
    "aprobada",
  ].includes(normalized)
    ? "Completado"
    : "Pendiente";
}

export function normalizeDelivery(value: string | null | undefined) {
  const delivery = value?.trim() ?? "";

  if (
    !delivery ||
    /retiro|pickup|pick-up|sucursal|branch/i.test(delivery)
  ) {
    return "Envío a domicilio";
  }

  return delivery;
}

function mapSale(sale: SaleRow): Order {
  const user = relationValue(sale.usuarios);
  const payment = relationValue(sale.pagos);
  const details = Array.isArray(sale.detalle_venta)
    ? sale.detalle_venta
    : sale.detalle_venta
      ? [sale.detalle_venta]
      : [];

  const lines: OrderLine[] = details.map((detail) => {
    const product = relationValue(detail.producto);
    const category = relationValue(product?.categoria ?? null);
    const quantity = Number(detail.cantidad ?? 0);
    const subtotal =
      numberValue(detail.subtotal) ||
      numberValue(detail.precio) * quantity;

    return {
      productId: Number(product?.id_producto ?? 0),
      productName: product?.nombre ?? "Producto San Melvin",
      category: category?.nombrecategoria ?? "Medicamentos",
      quantity,
      subtotal,
    };
  });

  return {
    id: sale.id_ventas,
    number: `SM-${String(sale.id_ventas).padStart(4, "0")}`,
    customer: user?.nombre ?? "Cliente San Melvin",
    email: user?.correo ?? "cliente@sanmelvin.com",
    date: sale.fechaventa,
    total: numberValue(sale.total),
    status: normalizeOrderStatus(sale.estado),
    paymentMethod: payment?.metodopago ?? "Tarjeta de crédito",
    paymentStatus: normalizePaymentStatus(payment?.estado),
    delivery: normalizeDelivery(sale.direccion_entrega),
    items: lines.reduce((sum, line) => sum + line.quantity, 0),
    lines,
  };
}

async function loadOrders(): Promise<Order[]> {
  const supabase = getSupabaseAdmin() ?? getSupabase();
  if (!supabase) return demoOrders;

  try {
    const { data, error } = await supabase
      .from("ventas")
      .select(
        "id_ventas,fechaventa,total,estado,direccion_entrega,usuarios:usuario(nombre,correo),pagos(metodopago,estado),detalle_venta(cantidad,precio,subtotal,producto(id_producto,nombre,id_categoria,categoria(nombrecategoria)))",
      )
      .order("fechaventa", { ascending: false })
      .limit(500);

    if (error || !data?.length) return demoOrders;

    return (data as unknown as SaleRow[]).map(mapSale);
  } catch {
    return demoOrders;
  }
}

export const getOrders = cache(loadOrders);

export async function getPopularCategories(limit = 6) {
  const [{ categories }, orders] = await Promise.all([getCatalog(), getOrders()]);
  const unitsByCategory = new Map<string, number>();

  for (const order of orders) {
    if (order.status !== "Completada") continue;
    for (const line of order.lines) {
      unitsByCategory.set(
        line.category,
        (unitsByCategory.get(line.category) ?? 0) + line.quantity,
      );
    }
  }

  const units = (category: Category) => unitsByCategory.get(category.name) ?? 0;

  return [...categories]
    .sort((a, b) => units(b) - units(a) || a.id - b.id)
    .slice(0, Math.max(1, limit));
}

export async function getLowStockProducts() {
  const { products } = await getCatalog();
  return products
    .filter((product) => product.stock <= product.minStock)
    .sort((a, b) => a.stock - b.stock);
}

function isResolvedAlert(status: string | null | undefined) {
  const normalized = (status ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  return ["atendida", "atendido", "resuelta", "resuelto", "resolved"].includes(
    normalized,
  );
}

async function loadStockAlerts(): Promise<StockAlert[]> {
  const supabase = getSupabaseAdmin() ?? getSupabase();
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from("alertas_stock")
      .select(
        "id_alerta,id_producto,existencia_actual,existencia_minima,fecha_alerta,estado,productos:producto(nombre,imagen_url,existencia,existencia_minima)",
      )
      .order("fecha_alerta", { ascending: false })
      .limit(250);

    if (error || !data?.length) return [];

    return (data as unknown as StockAlertRow[])
      .filter((alert) => !isResolvedAlert(alert.estado))
      .map((alert) => {
        const product = relationValue(alert.productos);

        return {
          id: Number(alert.id_alerta),
          productId: Number(alert.id_producto),
          productName: product?.nombre ?? "Producto San Melvin",
          productImage: product?.imagen_url || "/products/p1.jpg",
          currentStock: Number(product?.existencia ?? alert.existencia_actual),
          minStock: Number(product?.existencia_minima ?? alert.existencia_minima),
          alertStock: Number(alert.existencia_actual),
          alertMinStock: Number(alert.existencia_minima),
          status: alert.estado ?? "Pendiente",
          date: alert.fecha_alerta,
        };
      });
  } catch {
    return [];
  }
}

export const getStockAlerts = cache(loadStockAlerts);

export async function getAdminOverview() {
  const [catalog, orders, lowStock, stockAlerts] = await Promise.all([
    getCatalog(),
    getOrders(),
    getLowStockProducts(),
    getStockAlerts(),
  ]);

  return {
    products: catalog.products,
    categories: catalog.categories,
    orders,
    lowStock,
    stockAlerts,
    isDemo: catalog.isDemo,
  };
}
