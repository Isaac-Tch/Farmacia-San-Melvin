import type { Metadata } from "next";

import { AdminProducts } from "@/components/admin/admin-products";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Productos",
};

type AdminProductsPageProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

export default async function AdminProductsPage({
  searchParams,
}: AdminProductsPageProps) {
  const params = await searchParams;
  const initialQuery = Array.isArray(params.q) ? params.q[0] : (params.q ?? "");
  const { products, categories, isDemo } = await getCatalog();

  return (
    <AdminProducts
      products={products}
      categories={categories}
      initialQuery={initialQuery}
      isDemo={isDemo}
    />
  );
}
