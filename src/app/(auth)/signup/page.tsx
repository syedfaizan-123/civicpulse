"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BookOpen, User, Building2, GraduationCap, Briefcase, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

type Role = "STUDENT" | "UNIVERSITY" | "INDUSTRY";

const roleOptions: { value: Role; label: string; desc: string; icon: React.ReactNode }[] = [
  { value: "STUDENT", label: "Student", desc: "Join teams, solve challenges", icon: <GraduationCap className="h-5 w-5" /> },
  { value: "UNIVERSITY", label: "University", desc: "Post research challenges", icon: <Building2 className="h-5 w-5" /> },
  { value: "INDUSTRY", label: "Industry", desc: "Post real-world problems", icon: <Briefcase className="h-5 w-5" /> },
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

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center pb-2">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="h-10 w-10 rounded-lg bg-amber-600 flex items-center justify-center">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <span className="font-semibold text-slate-900 text-xl">CivicPulse</span>
          </Link>
          <CardTitle className="text-2xl">Create your account</CardTitle>
          <p className="text-slate-500 text-sm mt-1">Join the platform connecting academia, industry, and students</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selector */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-3">I am a...</label>
              <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Select your role">
                {roleOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={role === opt.value}
                    onClick={() => setRole(opt.value)}
                    className={`relative p-4 rounded-lg border-2 transition-all ${
                      role === opt.value
                        ? "border-amber-500 bg-amber-50"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <span className="text-xl">{opt.icon}</span>
                    </div>
                    <div className="font-medium text-slate-900 text-center">{opt.label}</div>
                    <div className="text-xs text-slate-500 text-center mt-1">{opt.desc}</div>
                    {role === opt.value && (
                      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-4 border-transparent border-t-amber-500" />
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
              />
            )}

            <div className="relative">
              <Input
                label="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                error={errors.password}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                className="absolute right-3 top-[38px] text-slate-400 hover:text-slate-600"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>

            <Input
              label="Confirm Password"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              error={errors.confirmPassword}
              placeholder="••••••••"
              required
            />

            {errors.form && (
              <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm">{errors.form}</div>
            )}

            <Button type="submit" className="w-full" disabled={loading} size="lg">
              {loading ? "Creating account..." : "Create Account"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account? <Link href="/login" className="text-amber-600 hover:underline font-medium">Sign in</Link>
          </p>

          <div className="mt-6 pt-6 border-t border-slate-200">
            <p className="text-xs text-slate-500 text-center mb-3">Demo accounts (password: demo1234)</p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setFormData({ name: "Demo Student", email: "student@demo.com", password: "demo1234", confirmPassword: "demo1234", orgName: "" });
                  setRole("STUDENT");
                }}
                className="text-xs px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => {
                  setFormData({ name: "Demo University", email: "university@demo.com", password: "demo1234", confirmPassword: "demo1234", orgName: "Demo University" });
                  setRole("UNIVERSITY");
                }}
                className="text-xs px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                University
              </button>
              <button
                type="button"
                onClick={() => {
                  setFormData({ name: "Demo Industry", email: "industry@demo.com", password: "demo1234", confirmPassword: "demo1234", orgName: "Demo Corp" });
                  setRole("INDUSTRY");
                }}
                className="text-xs px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                Industry
              </button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}