"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Icon } from "@/components/ui/icons";

export function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const logout = async () => {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={logout}
      disabled={loading}
      className="flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-[12.5px] font-bold text-muted transition hover:border-coral/30 hover:bg-coral-soft hover:text-coral"
    >
      <Icon name="logout" size={14} />
      {loading ? "Saliendo..." : "Cerrar sesión"}
    </button>
  );
}
