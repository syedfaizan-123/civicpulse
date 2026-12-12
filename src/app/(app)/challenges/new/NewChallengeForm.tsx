"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input, Textarea, Select } from "@/components/ui/Input";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

const categories = [
  { value: "SUSTAINABILITY", label: "Sustainability" },
  { value: "EDUCATION", label: "Education" },
  { value: "HEALTH", label: "Health" },
  { value: "ACCESSIBILITY", label: "Accessibility" },
  { value: "AGRICULTURE", label: "Agriculture" },
  { value: "URBAN_INFRASTRUCTURE", label: "Urban Infrastructure" },
  { value: "DIGITAL_INCLUSION", label: "Digital Inclusion" },
];

export default function NewChallengePage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: "",
    summary: "",
    description: "",
    category: "SUSTAINABILITY",
    sdg: "11",
    deadline: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    if (form.title.trim().length < 8) {
      setErrors({ title: "Title must be at least 8 characters" });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/challenges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, sdg: Number(form.sdg) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create challenge");
      router.push(`/challenges/${data.challenge.id}`);
      router.refresh();
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : "Something went wrong" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Post a Challenge</h1>
        <p className="text-slate-600 mt-1">Describe a real societal problem for student teams to solve.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader><h2 className="font-semibold text-slate-900">Basics</h2></CardHeader>
          <CardContent className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5" htmlFor="title">Title</label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Reducing food waste in campus messes"
                error={errors.title}
                maxLength={120}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5" htmlFor="summary">One-line summary</label>
              <Textarea
                id="summary"
                rows={2}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                placeholder="A concise description shown on cards."
                maxLength={220}
                required
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5" htmlFor="category">Category</label>
                <Select
                  id="category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5" htmlFor="sdg">UN SDG</label>
                <Select id="sdg" value={form.sdg} onChange={(e) => setForm({ ...form, sdg: e.target.value })}>
                  {Array.from({ length: 17 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>SDG {n}</option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5" htmlFor="deadline">Deadline</label>
                <Input
                  id="deadline"
                  type="date"
                  value={form.deadline}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                  required
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><h2 className="font-semibold text-slate-900">Full Brief</h2></CardHeader>
          <CardContent>
            <Textarea
              rows={10}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Context, why it matters, constraints, what a good solution looks like..."
              required
            />
          </CardContent>
        </Card>

        {errors.form && <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm">{errors.form}</div>}

        <div className="flex items-center justify-end gap-3">
          <Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Publishing..." : "Publish Challenge"}
          </Button>
        </div>
      </form>
    </div>
  );
}