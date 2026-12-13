"use client";

import { useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import ImageUpload from "@/components/ui/ImageUpload";
import LocationInput from "@/components/ui/LocationInput";

export default function SubmitSolutionPage() {
  const { id } = useParams<{ id: string }>();
  const search = useSearchParams();
  const router = useRouter();
  const teamId = search.get("team");
  const [form, setForm] = useState({ 
    title: "", 
    summary: "", 
    repoUrl: "", 
    demoUrl: "",
    // Location fields
    address: "",
    city: "",
    state: "",
    country: "India",
    latitude: undefined as number | undefined,
    longitude: undefined as number | undefined,
  });
  const [images, setImages] = useState<Array<{
    id?: string;
    key?: string;
    filename: string;
    url: string;
    mimeType: string;
    size: number;
    isNew?: boolean;
  }>>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLocationChange = (location: {
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    latitude?: number;
    longitude?: number;
  }) => {
    setForm((prev) => ({ ...prev, ...location }));
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          ...form, 
          teamId,
          // Location fields
          address: form.address || undefined,
          city: form.city || undefined,
          state: form.state || undefined,
          country: form.country || undefined,
          latitude: form.latitude,
          longitude: form.longitude,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-10">
      <Link href={`/challenges/${id}`} className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary transition-colors mb-6">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to challenge
      </Link>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-text-primary">Submit Your Solution</h1>
        <p className="text-text-secondary mt-1">Share what your team built. Include images and location for your implementation.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader><h2 className="font-semibold text-text-primary">Solution Details</h2></CardHeader>
          <CardContent className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5" htmlFor="title">Title</label>
              <Input id="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Project name" required maxLength={120} />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5" htmlFor="summary">Summary</label>
              <Textarea id="summary" rows={4} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} placeholder="What does it do, who does it help, how does it work?" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5" htmlFor="repoUrl">Repository URL (optional)</label>
              <Input id="repoUrl" type="url" value={form.repoUrl} onChange={(e) => setForm({ ...form, repoUrl: e.target.value })} placeholder="https://github.com/team/project" />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5" htmlFor="demoUrl">Demo URL (optional)</label>
              <Input id="demoUrl" type="url" value={form.demoUrl} onChange={(e) => setForm({ ...form, demoUrl: e.target.value })} placeholder="https://your-demo.vercel.app" />
            </div>
          </CardContent>
        </Card>

        {/* Solution Images Section */}
        <Card>
          <CardHeader><h2 className="font-semibold text-text-primary">Solution Images (Optional)</h2></CardHeader>
          <CardContent>
            <ImageUpload
              entityType="submission"
              entityId="new" // Will be replaced with actual ID after creation
              existingImages={images}
              onImagesChange={setImages}
              maxFiles={10}
              label="Upload Solution Images"
              description="Add photos showing your solution, implementation, or results. Maximum 10 images, 5MB each."
            />
          </CardContent>
        </Card>

        {/* Solution Location Section */}
        <Card>
          <CardHeader><h2 className="font-semibold text-text-primary">Implementation Location (Optional)</h2></CardHeader>
          <CardContent>
            <LocationInput
              label="Where was this solution implemented?"
              description="Enter the implementation location manually, search on the map, or use your current location."
              value={{
                address: form.address,
                city: form.city,
                state: form.state,
                country: form.country,
                latitude: form.latitude,
                longitude: form.longitude,
              }}
              onChange={(location) => setForm((prev) => ({ ...prev, ...location }))}
              entityType="submission"
              showMap={true}
            />
          </CardContent>
        </Card>

        {error && <div className="p-3 rounded-lg bg-error/10 border border-error/20 text-error text-sm">{error}</div>}

        <div className="flex items-center justify-end gap-3">
          <Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" disabled={loading}>{loading ? "Submitting..." : "Submit Solution"}</Button>
        </div>
      </form>
    </div>
  );
}