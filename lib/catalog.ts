import { cache } from "react";

import { demoCategories, demoOrders, demoProducts } from "@/lib/data/demo";
import { slugify } from "@/lib/format";
import { getSupabase, getSupabaseAdmin } from "@/lib/supabase";
import type { Category, Order, OrderStatus, Product, Review } from "@/lib/types";

type CategoryRow = {
  id_categoria: number;
  nombrecategoria: string;
  descripcion: string | null;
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

type SaleRow = {
  id_ventas: number;
  fechaventa: string;
  total: number | string;
  estado: string | null;
  direccion_entrega: string | null;
  usuarios?: { nombre: string; correo: string } | { nombre: string; correo: string }[] | null;
  pagos?: { metodopago: string } | { metodopago: string }[] | null;
  detalle_venta?: { cantidad: number } | { cantidad: number }[] | null;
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

function normalizeStatus(status: string | null | undefined): OrderStatus {
  const allowed: OrderStatus[] = [
    "Pendiente",
    "Preparando",
    "Enviado",
    "Entregado",
    "Cancelado",
  ];

  return allowed.find((item) => item === status) ?? "Pendiente";
}

async function loadOrders(): Promise<Order[]> {
  const supabase = getSupabaseAdmin() ?? getSupabase();
  if (!supabase) return demoOrders;

  try {
    const { data, error } = await supabase
      .from("ventas")
      .select(
        "id_ventas,fechaventa,total,estado,direccion_entrega,usuarios:usuario(nombre,correo),pagos(metodopago),detalle_venta(cantidad)",
      )
      .order("fechaventa", { ascending: false })
      .limit(50);

    if (error || !data?.length) return demoOrders;

    return (data as unknown as SaleRow[]).map((sale) => {
      const user = Array.isArray(sale.usuarios)
        ? sale.usuarios[0]
        : sale.usuarios;
      const payment = Array.isArray(sale.pagos) ? sale.pagos[0] : sale.pagos;
      const details = Array.isArray(sale.detalle_venta)
        ? sale.detalle_venta
        : sale.detalle_venta
          ? [sale.detalle_venta]
          : [];

      return {
        id: sale.id_ventas,
        number: `SM-${String(sale.id_ventas).padStart(4, "0")}`,
        customer: user?.nombre ?? "Cliente San Melvin",
        email: user?.correo ?? "cliente@sanmelvin.com",
        date: sale.fechaventa,
        total: numberValue(sale.total),
        status: normalizeStatus(sale.estado),
        paymentMethod: payment?.metodopago ?? "Tarjeta de crédito",
        delivery: sale.direccion_entrega ?? "Envío estándar a domicilio",
        items: details.reduce((sum, detail) => sum + Number(detail.cantidad), 0),
      };
    });
  } catch {
    return demoOrders;
  }
}

export const getOrders = cache(loadOrders);

export async function getLowStockProducts() {
  const { products } = await getCatalog();
  return products
    .filter((product) => product.stock <= product.minStock)
    .sort((a, b) => a.stock - b.stock);
}

export async function getAdminOverview() {
  const [catalog, orders, lowStock] = await Promise.all([
    getCatalog(),
    getOrders(),
    getLowStockProducts(),
  ]);

  return {
    products: catalog.products,
    categories: catalog.categories,
    orders,
    lowStock,
    isDemo: catalog.isDemo,
  };
}
