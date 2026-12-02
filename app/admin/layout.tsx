import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/admin-shell";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: {
    default: "Panel administrativo",
    template: "%s | Admin San Melvin",
  },
  description:
    "Panel de administración de Farmacia San Melvin: ventas, productos e inventario.",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSession();

  return <AdminShell user={user}>{children}</AdminShell>;
}
