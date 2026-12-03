import type { Metadata } from "next";

import { AdminCategories } from "@/components/admin/admin-categories";
import { getAdminCategories } from "@/lib/admin";
import { getSupabaseAdmin } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Categorías",
};

export default async function AdminCategoriesPage() {
  const categories = await getAdminCategories();

  return (
    <AdminCategories
      categories={categories}
      isDemo={!getSupabaseAdmin()}
    />
  );
}
