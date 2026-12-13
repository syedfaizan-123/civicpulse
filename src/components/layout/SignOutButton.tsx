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
      className="w-full flex items-center gap-2 text-left px-4 py-2 text-sm text-destructive hover:bg-muted transition-colors disabled:opacity-50"
    >
      <LogOut className="h-4 w-4" aria-hidden="true" />
      {loading ? "Signing out…" : "Sign out"}
    </button>
  );
}
