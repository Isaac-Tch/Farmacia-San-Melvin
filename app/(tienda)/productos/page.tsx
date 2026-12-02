import type { Metadata } from "next";

import { CatalogBrowser } from "@/components/products/catalog-browser";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Catálogo de productos",
  description:
    "Explora medicamentos, vitaminas, dermocosmética y cuidado personal en Farmacia San Melvin.",
};

export const revalidate = 60;

type ProductsPageProps = {
  searchParams: Promise<{
    q?: string | string[];
    categoria?: string | string[];
  }>;
};

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const query = Array.isArray(params.q) ? params.q[0] : params.q;
  const category = Array.isArray(params.categoria)
    ? params.categoria[0]
    : params.categoria;
  const { products, categories } = await getCatalog();

  return (
    <CatalogBrowser
      key={`${query ?? "todas"}-${category ?? "todas"}`}
      products={products}
      categories={categories}
      initialQuery={query ?? ""}
      initialCategory={category ?? "todas"}
    />
  );
}
