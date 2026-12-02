import type { Metadata } from "next";

import { AdminSales } from "@/components/admin/admin-sales";
import { getAdminOverview } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Ventas",
};

export default async function AdminSalesPage() {
  const { orders, isDemo } = await getAdminOverview();

  return <AdminSales orders={orders} isDemo={isDemo} />;
}
