import type { Metadata } from "next";

import { AdminUsers } from "@/components/admin/admin-users";
import { getAdminRoles, getAdminUsers } from "@/lib/admin";
import { getSession } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Usuarios",
};

export default async function AdminUsersPage() {
  const [users, roles, session] = await Promise.all([
    getAdminUsers(),
    getAdminRoles(),
    getSession(),
  ]);

  return (
    <AdminUsers
      users={users}
      roles={roles}
      currentUserId={session?.id ?? null}
      isDemo={!getSupabaseAdmin()}
    />
  );
}
