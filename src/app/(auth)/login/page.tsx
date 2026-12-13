"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.email.trim()) newErrors.email = "Email is required";
    if (!formData.password) newErrors.password = "Password is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : "Something went wrong" });
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email: string) => {
    setFormData({ email, password: "demo1234" });
    setErrors({});
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-main px-4 py-12">
      {/* Geometric background accents */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-10 w-64 h-64 rounded-full border border-border-light opacity-30" />
        <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full border border-border-light opacity-20" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full border border-border-light opacity-10" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <Card className="bg-surface-primary border-border-light">
          <CardHeader className="text-center pb-6">
            <Link href="/" className="inline-flex items-center gap-3 mb-8">
              <div className="relative">
                <div className="h-12 w-12 rounded-xl bg-text-primary flex items-center justify-center">
                  <svg className="h-7 w-7 text-surface-elevated" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div className="absolute -top-1 -right-1 h-3 w-3 border-t-2 border-r-2 border-border-medium" />
              </div>
              <span className="font-heading font-semibold text-xl text-text-primary">CivicConnect</span>
            </Link>
            <h1 className="font-heading font-semibold text-3xl text-text-primary mb-2">Welcome Back</h1>
            <p className="text-text-secondary">Sign in to continue to your dashboard</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                error={errors.email}
                placeholder="alex@university.edu"
                required
                autoComplete="email"
                leftIcon={<Mail className="h-5 w-5 text-text-muted" />}
              />

              <Input
                label="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                error={errors.password}
                placeholder="••••••••"
                required
                autoComplete="current-password"
                leftIcon={<Lock className="h-5 w-5 text-text-muted" />}
                rightIcon={
                  <button
                    type="button"
                    className="text-text-muted hover:text-text-primary transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                }
              />

              {errors.form && (
                <div className="p-3 rounded-xl bg-error/10 border border-error/20 text-error text-sm flex items-center gap-2">
                  <svg className="h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  {errors.form}
                </div>
              )}

              <Button type="submit" className="w-full" disabled={loading} size="lg">
                {loading ? "Signing In…" : "Sign In"}
              </Button>
            </form>

            <p className="mt-8 text-center text-sm text-text-secondary">
              Don&apos;t have an account?{" "}
              <Link href="/signup" className="font-medium text-text-primary hover:underline">Sign up</Link>
            </p>

            <div className="mt-8 pt-8 border-t border-border-light">
              <p className="text-xs text-text-muted text-center mb-4">Demo accounts (password: demo1234)</p>
              <div className="grid grid-cols-3 gap-2">
                {["student@demo.com", "university@demo.com", "industry@demo.com"].map((email) => (
                  <button
                    key={email}
                    type="button"
                    onClick={() => fillDemo(email)}
                    className="px-3 py-2 text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-bg-muted rounded-xl transition-all duration-200 truncate"
                  >
                    {email.split("@")[0]}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}