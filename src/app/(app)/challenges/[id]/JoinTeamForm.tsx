"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function JoinTeamForm({
  teamId,
  challengeId,
  createNew = false,
}: {
  teamId?: string;
  challengeId?: string;
  createNew?: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(createNew ? "/api/teams" : `/api/teams/${teamId}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createNew ? { name, challengeId } : {}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  if (!createNew) {
    return (
      <div className="flex flex-col items-end gap-1">
        <Button size="sm" onClick={handleSubmit} disabled={loading}>
          {loading ? "Joining..." : "Join Team"}
        </Button>
        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <Input
        placeholder="Team name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        maxLength={60}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Creating..." : "Create Team"}
      </Button>
    </form>
  );
}