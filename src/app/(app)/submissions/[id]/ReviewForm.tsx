"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";

export default function ReviewForm({ submissionId }: { submissionId: string }) {
  const router = useRouter();
  const [score, setScore] = useState(7);
  const [feedback, setFeedback] = useState("");
  const [decision, setDecision] = useState("NEEDS_WORK");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (feedback.trim().length < 10) {
      setError("Feedback must be at least 10 characters.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId, score, feedback, decision }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit review");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2" htmlFor="score">
          Score: <span className="text-amber-700 font-bold">{score}/10</span>
        </label>
        <input
          id="score"
          type="range"
          min={1}
          max={10}
          value={score}
          onChange={(e) => setScore(Number(e.target.value))}
          className="w-full accent-amber-600"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5" htmlFor="feedback">Feedback</label>
        <Textarea
          id="feedback"
          rows={4}
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Strengths, gaps, and what would make this deployable..."
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">Decision</label>
        <div className="flex gap-2">
          {[
            { value: "SELECTED", label: "Select" },
            { value: "NEEDS_WORK", label: "Needs work" },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setDecision(opt.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border ${
                decision === opt.value
                  ? "border-amber-500 bg-amber-50 text-amber-700"
                  : "border-slate-300 text-slate-600 hover:border-slate-400"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Submit Review"}</Button>
    </form>
  );
}