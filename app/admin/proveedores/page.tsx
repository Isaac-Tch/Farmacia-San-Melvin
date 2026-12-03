import type { Metadata } from "next";

import { AdminSuppliers } from "@/components/admin/admin-suppliers";
import { getAdminSuppliers } from "@/lib/admin";
import { getSupabaseAdmin } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Proveedores",
};

export default async function AdminSuppliersPage() {
  const suppliers = await getAdminSuppliers();

  return (
    <AdminSuppliers suppliers={suppliers} isDemo={!getSupabaseAdmin()} />
  );
}
