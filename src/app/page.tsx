import Link from "next/link";
import { BookOpen, Users, Lightbulb, Target, ArrowRight, CheckCircle, TrendingUp, Shield } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { prisma } from "@/lib/prisma";

const features = [
  {
    icon: Lightbulb,
    title: "Real Challenges",
    description: "Universities and industry post authentic societal problems aligned with UN SDGs.",
  },
  {
    icon: Users,
    title: "Collaborative Teams",
    description: "Students form cross-disciplinary teams of up to 4 to tackle challenges together.",
  },
  {
    icon: Target,
    title: "Structured Process",
    description: "From problem definition to solution review — a clear workflow with deadlines.",
  },
  {
    icon: TrendingUp,
    title: "Measurable Impact",
    description: "Track solutions from submission to real-world deployment and adoption.",
  },
];

const categories = [
  { key: "SUSTAINABILITY", label: "Sustainability", sdg: [7, 11, 12, 13], icon: "🌱" },
  { key: "EDUCATION", label: "Education", sdg: [4], icon: "📚" },
  { key: "HEALTH", label: "Health", sdg: [3], icon: "🏥" },
  { key: "ACCESSIBILITY", label: "Accessibility", sdg: [10, 11], icon: "♿" },
  { key: "AGRICULTURE", label: "Agriculture", sdg: [2, 15], icon: "🌾" },
  { key: "URBAN_INFRASTRUCTURE", label: "Urban Infrastructure", sdg: [9, 11], icon: "🏙️" },
  { key: "DIGITAL_INCLUSION", label: "Digital Inclusion", sdg: [4, 9, 10], icon: "💻" },
];

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [activeChallenges, students, solutions, institutions] = await Promise.all([
    prisma.challenge.count({ where: { status: { in: ["OPEN", "IN_PROGRESS"] } } }),
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.submission.count(),
    prisma.user.count({ where: { role: { in: ["UNIVERSITY", "INDUSTRY"] } } }),
  ]);

  const stats = [
    { value: activeChallenges, label: "Active Challenges", icon: Lightbulb },
    { value: students, label: "Student Participants", icon: Users },
    { value: solutions, label: "Solutions Submitted", icon: CheckCircle },
    { value: institutions, label: "Partner Organizations", icon: Shield },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-white py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 text-amber-700 text-sm font-medium mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
              Live platform — {activeChallenges} active {activeChallenges === 1 ? "challenge" : "challenges"}
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 tracking-tight mb-6 text-balance">
              Societal Challenges,
              <br />
              <span className="text-amber-600">Collaborative Solutions</span>
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
              CivicPulse connects universities and industry with student teams to solve real-world problems.
              From climate resilience to digital inclusion — your skills create measurable impact.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/challenges">Explore Challenges <ArrowRight className="h-4 w-4 ml-2" /></Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                <Link href="/challenges/new">Post a Challenge</Link>
              </Button>
            </div>
          </div>

          {/* Live Stats */}
          <div className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {stats.map((stat) => (
              <Card key={stat.label} className="text-center">
                <CardContent className="py-6">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <stat.icon className="h-6 w-6 text-amber-600" aria-hidden="true" />
                  </div>
                  <div className="text-3xl sm:text-4xl font-bold text-slate-900">{stat.value}</div>
                  <div className="text-sm text-slate-500">{stat.label}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white border-y border-slate-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature) => (
              <div key={feature.title}>
                <div className="h-11 w-11 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center mb-4">
                  <feature.icon className="h-5 w-5 text-amber-600" aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-1.5">{feature.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">How It Works</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">A simple four-step process from problem to impact.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { step: "01", title: "Post Challenge", desc: "Universities & industry publish real problems with context, deadlines, and SDG tags.", icon: BookOpen },
              { step: "02", title: "Form Teams", desc: "Students browse, join existing teams, or create new ones (max 4 members).", icon: Users },
              { step: "03", title: "Build Solutions", desc: "Teams collaborate, iterate, and submit — repo links, demos, and documentation.", icon: Lightbulb },
              { step: "04", title: "Review & Deploy", desc: "Posters score solutions 1–10, give feedback, and select winners for implementation.", icon: Target },
            ].map((item) => (
              <Card key={item.step} className="relative overflow-hidden">
                <CardContent className="p-6">
                  <div className="absolute top-4 right-4 text-slate-100 text-4xl font-bold">{item.step}</div>
                  <div className="h-12 w-12 rounded-lg bg-amber-50 flex items-center justify-center mb-4">
                    <item.icon className="h-6 w-6 text-amber-600" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Challenge Categories */}
      <section className="py-20 lg:py-28 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">Challenge Categories</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">Aligned with UN Sustainable Development Goals — every challenge maps to measurable global targets.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.key}
                href={`/challenges?category=${cat.key}`}
                className="group bg-white border border-slate-200 rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow"
              >
                <div className="text-3xl mb-3">{cat.icon}</div>
                <h3 className="font-semibold text-slate-900 mb-1 group-hover:text-amber-600 transition-colors">{cat.label}</h3>
                <p className="text-xs text-slate-500 flex flex-wrap gap-1">
                  {cat.sdg.map((sdg) => (
                    <span key={sdg} className="px-2 py-0.5 bg-slate-100 rounded text-slate-600">SDG {sdg}</span>
                  ))}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 lg:py-28 bg-primary">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Ready to Make an Impact?</h2>
          <p className="text-lg text-slate-200 mb-8">Join students solving real challenges. Or post your organization&apos;s problem today.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button asChild size="lg" className="bg-amber-600 hover:bg-amber-500 w-full sm:w-auto">
              <Link href="/signup">Get Started Free <ArrowRight className="h-4 w-4 ml-2" /></Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="border-white text-white hover:bg-white/10 w-full sm:w-auto">
              <Link href="/challenges">Browse Challenges</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
