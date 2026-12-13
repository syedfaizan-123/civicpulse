"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut } from "lucide-react";

export default function SignOutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function signOut() {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={loading}
      className="w-full flex items-center gap-3 text-left px-4 py-3 text-sm font-medium text-text-secondary hover:text-error hover:bg-bg-muted rounded-xl transition-all duration-200 disabled:opacity-50"
    >
      <LogOut className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
      {loading ? "Signing out…" : "Sign out"}
    </button>
  );
}