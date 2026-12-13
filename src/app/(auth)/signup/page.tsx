"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Mail, Lock, User, Building2, GraduationCap, Briefcase, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

type Role = "STUDENT" | "UNIVERSITY" | "INDUSTRY";

const roleOptions: { value: Role; label: string; desc: string; icon: React.ReactNode }[] = [
  { value: "STUDENT", label: "Student", desc: "Join teams, solve challenges", icon: <GraduationCap className="h-6 w-6" /> },
  { value: "UNIVERSITY", label: "University", desc: "Post research challenges", icon: <Building2 className="h-6 w-6" /> },
  { value: "INDUSTRY", label: "Industry", desc: "Post real-world problems", icon: <Briefcase className="h-6 w-6" /> },
];

export default function SignupPage() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("STUDENT");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    orgName: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = "Invalid email format";
    if (formData.password.length < 8) newErrors.password = "Password must be at least 8 characters";
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = "Passwords do not match";
    if ((role === "UNIVERSITY" || role === "INDUSTRY") && !formData.orgName.trim()) {
      newErrors.orgName = "Organization name is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Signup failed");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : "Something went wrong" });
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role: Role) => {
    const demos = {
      STUDENT: { name: "Demo Student", email: "student@demo.com", orgName: "" },
      UNIVERSITY: { name: "Demo University", email: "university@demo.com", orgName: "Demo University" },
      INDUSTRY: { name: "Demo Industry", email: "industry@demo.com", orgName: "Demo Corp" },
    };
    const demo = demos[role];
    setFormData({ ...demo, password: "demo1234", confirmPassword: "demo1234" });
    setRole(role);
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
            <h1 className="font-heading font-semibold text-3xl text-text-primary mb-2">Create Your Account</h1>
            <p className="text-text-secondary">Join the platform connecting academia, industry, and students</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Role Selector */}
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-4">I am a...</label>
                <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Select your role">
                  {roleOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={role === opt.value}
                      onClick={() => setRole(opt.value)}
                      className={`relative p-4 rounded-xl border-2 transition-all duration-200 flex flex-col items-center ${
                        role === opt.value
                          ? "border-text-primary bg-bg-muted"
                          : "border-border-light hover:border-border-medium hover:bg-bg-muted"
                      }`}
                    >
                      <div className={`flex items-center justify-center mb-2 ${role === opt.value ? "text-text-primary" : "text-text-muted"}`}>
                        {opt.icon}
                      </div>
                      <div className={`font-medium text-sm ${role === opt.value ? "text-text-primary" : "text-text-secondary"}`}>
                        {opt.label}
                      </div>
                      <div className="text-xs text-text-muted text-center">{opt.desc}</div>
                      {role === opt.value && (
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-text-primary" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <Input
                label="Full Name"
                name="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                error={errors.name}
                placeholder="Alex Morgan"
                required
                leftIcon={<User className="h-5 w-5 text-text-muted" />}
              />

              <Input
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                error={errors.email}
                placeholder="alex@university.edu"
                required
                leftIcon={<Mail className="h-5 w-5 text-text-muted" />}
              />

              {(role === "UNIVERSITY" || role === "INDUSTRY") && (
                <Input
                  label="Organization Name"
                  name="orgName"
                  value={formData.orgName}
                  onChange={(e) => setFormData({ ...formData, orgName: e.target.value })}
                  error={errors.orgName}
                  placeholder={role === "UNIVERSITY" ? "Stanford University" : "Google Research"}
                  required
                  leftIcon={<Building2 className="h-5 w-5 text-text-muted" />}
                />
              )}

              <Input
                label="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                error={errors.password}
                placeholder="••••••••"
                required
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

              <Input
                label="Confirm Password"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                error={errors.confirmPassword}
                placeholder="••••••••"
                required
                leftIcon={<Lock className="h-5 w-5 text-text-muted" />}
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
                {loading ? "Creating Account…" : "Create Account"}
              </Button>
            </form>

            <p className="mt-8 text-center text-sm text-text-secondary">
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-text-primary hover:underline">Sign in</Link>
            </p>

            <div className="mt-8 pt-8 border-t border-border-light">
              <p className="text-xs text-text-muted text-center mb-4">Demo accounts (password: demo1234)</p>
              <div className="grid grid-cols-3 gap-2">
                {(["STUDENT", "UNIVERSITY", "INDUSTRY"] as Role[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => fillDemo(r)}
                    className={`px-3 py-2.5 text-xs font-medium rounded-xl transition-all duration-200 ${
                      role === r
                        ? "bg-text-primary text-surface-elevated"
                        : "text-text-secondary hover:text-text-primary hover:bg-bg-muted"
                    }`}
                  >
                    {r === "STUDENT" ? "Student" : r === "UNIVERSITY" ? "University" : "Industry"}
                    {role === r && <Check className="h-3.5 w-3.5 ml-1.5" />}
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