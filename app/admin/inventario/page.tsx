import type { Metadata } from "next";

import { AdminInventory } from "@/components/admin/admin-inventory";
import { getAdminOverview } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Inventario",
};

export default async function AdminInventoryPage() {
  const { products, stockAlerts, isDemo } = await getAdminOverview();

  return (
    <AdminInventory
      products={products}
      stockAlerts={stockAlerts}
      isDemo={isDemo}
    />
  );
}
