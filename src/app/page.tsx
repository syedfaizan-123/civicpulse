import Link from "next/link";
import { Users, Lightbulb, Target, ArrowRight, CheckCircle, TrendingUp, Shield, BookOpen, LayoutDashboard, Sparkles } from "lucide-react";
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

const howItWorks = [
  { step: "01", title: "Post Challenge", desc: "Universities & industry publish real problems with context, deadlines, and SDG tags.", icon: BookOpen },
  { step: "02", title: "Form Teams", desc: "Students browse, join existing teams, or create new ones (max 4 members).", icon: Users },
  { step: "03", title: "Build Solutions", desc: "Teams collaborate, iterate, and submit — repo links, demos, and documentation.", icon: Lightbulb },
  { step: "04", title: "Review & Deploy", desc: "Posters score solutions 1–10, give feedback, and select winners for implementation.", icon: Target },
];

const categories = [
  { key: "SUSTAINABILITY", label: "Sustainability", sdg: [7, 11, 12, 13], icon: <Lightbulb className="h-7 w-7" /> },
  { key: "EDUCATION", label: "Education", sdg: [4], icon: <BookOpen className="h-7 w-7" /> },
  { key: "HEALTH", label: "Health", sdg: [3], icon: <Shield className="h-7 w-7" /> },
  { key: "ACCESSIBILITY", label: "Accessibility", sdg: [10, 11], icon: <Users className="h-7 w-7" /> },
  { key: "AGRICULTURE", label: "Agriculture", sdg: [2, 15], icon: <Sparkles className="h-7 w-7" /> },
  { key: "URBAN_INFRASTRUCTURE", label: "Urban Infrastructure", sdg: [9, 11], icon: <LayoutDashboard className="h-7 w-7" /> },
  { key: "DIGITAL_INCLUSION", label: "Digital Inclusion", sdg: [4, 9, 10], icon: <Target className="h-7 w-7" /> },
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
    <div className="flex flex-col bg-bg-main">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-bg-main">
        {/* Geometric background accents */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="geometric-accent geometric-accent-corner-tl" />
          <div className="geometric-accent geometric-accent-corner-br" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-border-light opacity-30" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full border border-border-medium opacity-20" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] rounded-full border border-border-dark opacity-10" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-bg-muted border border-border-light text-text-secondary text-sm font-medium mb-8">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-text-primary/20"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-text-primary"></span>
              </span>
              Live Platform — {activeChallenges} Active Challenge{activeChallenges !== 1 ? "s" : ""}
            </div>

            {/* Headline */}
            <h1 className="font-heading font-semibold tracking-tight text-text-primary mb-8 leading-[1.1] text-5xl sm:text-6xl lg:text-7xl">
              Turning Societal Challenges
              <br />
              <span className="relative">Into Collective Solutions</span>
            </h1>

            {/* Subheadline */}
            <p className="text-lg sm:text-xl lg:text-2xl text-text-secondary mb-12 max-w-3xl mx-auto leading-relaxed">
              Connect communities, universities and industries to discover problems, share expertise and build solutions that create measurable impact.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button asChild size="lg" variant="primary" className="w-full sm:w-auto min-w-[200px] gap-2">
                <Link href="/challenges">
                  Explore Challenges
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="w-full sm:w-auto min-w-[200px] gap-2 border-2">
                <Link href="/challenges/new">Post a Challenge</Link>
              </Button>
            </div>

            {/* Scroll indicator */}
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 animate-bounce">
              <svg className="h-6 w-6 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Live Stats Bar */}
      <section className="bg-bg-secondary border-y border-border-light py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center relative">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <div className="h-12 w-12 rounded-xl bg-surface-primary border border-border-light flex items-center justify-center">
                    <stat.icon className="h-6 w-6 text-text-primary" aria-hidden="true" />
                  </div>
                </div>
                <div className="font-heading font-semibold text-4xl sm:text-5xl text-text-primary">{stat.value}</div>
                <div className="text-sm text-text-secondary mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 lg:py-32 bg-bg-main">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="font-heading font-semibold text-4xl sm:text-5xl text-text-primary mb-6">How CivicConnect Works</h2>
            <p className="text-lg text-text-secondary">A simple four-step process from problem to measurable impact.</p>
            <div className="editorial-divider editorial-divider-centered mt-8" />
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {howItWorks.map((item) => (
              <Card key={item.step} className="group relative overflow-hidden h-full">
                <CardContent className="p-8 h-full flex flex-col">
                  {/* Step number */}
                  <div className="absolute top-6 right-6 font-heading font-bold text-5xl text-border-light/30">
                    {item.step}
                  </div>

                  {/* Icon */}
                  <div className="relative z-10 h-14 w-14 rounded-xl bg-surface-secondary border border-border-light flex items-center justify-center mb-6 transition-all duration-300 group-hover:bg-text-primary group-hover:border-text-primary">
                    <item.icon className="h-7 w-7 text-text-primary group-hover:text-surface-elevated transition-colors duration-300" aria-hidden="true" />
                  </div>

                  <h3 className="font-heading font-semibold text-xl text-text-primary mb-3">{item.title}</h3>
                  <p className="text-text-secondary leading-relaxed flex-1">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Capabilities */}
      <section className="py-24 lg:py-32 bg-bg-secondary border-y border-border-light">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            <div>
              <h2 className="font-heading font-semibold text-4xl sm:text-5xl text-text-primary mb-6">Built for Real Collaboration</h2>
              <p className="text-lg text-text-secondary mb-8 max-w-xl">
                Every feature designed to bridge the gap between problem owners and solution builders.
              </p>
              <div className="space-y-6">
                {features.map((feature) => (
                  <div key={feature.title} className="flex gap-4">
                    <div className="h-12 w-12 rounded-xl bg-surface-primary border border-border-light flex items-center justify-center flex-shrink-0">
                      <feature.icon className="h-6 w-6 text-text-primary" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-heading font-semibold text-lg text-text-primary mb-1">{feature.title}</h3>
                      <p className="text-text-secondary">{feature.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="relative aspect-square max-w-md mx-auto">
                {/* Collaboration visualization */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-full h-full max-w-[320px] max-h-[320px]">
                    <svg viewBox="0 0 320 320" className="w-full h-full" aria-hidden="true">
                      <defs>
                        <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#171717" stopOpacity="0.1" />
                          <stop offset="100%" stopColor="#171717" stopOpacity="0" />
                        </radialGradient>
                      </defs>
                      <circle cx="160" cy="160" r="140" fill="url(#centerGlow)" />
                      
                      {/* Nodes */}
                      <g stroke="var(--color-border-medium)" strokeWidth="1.5" fill="none">
                        <line x1="160" y1="160" x2="160" y2="40" strokeDasharray="8,8" opacity="0.5" />
                        <line x1="160" y1="160" x2="280" y2="120" strokeDasharray="8,8" opacity="0.5" />
                        <line x1="160" y1="160" x2="280" y2="200" strokeDasharray="8,8" opacity="0.5" />
                        <line x1="160" y1="160" x2="160" y2="280" strokeDasharray="8,8" opacity="0.5" />
                        <line x1="160" y1="160" x2="40" y2="200" strokeDasharray="8,8" opacity="0.5" />
                        <line x1="160" y1="160" x2="40" y2="120" strokeDasharray="8,8" opacity="0.5" />
                      </g>
                      
                      {/* Central node */}
                      <circle cx="160" cy="160" r="32" fill="var(--color-text-primary)" />
                      <text x="160" y="168" textAnchor="middle" fill="var(--color-surface-elevated)" fontFamily="Montserrat" fontSize="14" fontWeight="600">CC</text>
                      
                      {/* Outer nodes */}
                      <g>
                        <circle cx="160" cy="40" r="20" fill="var(--color-surface-elevated)" stroke="var(--color-text-primary)" strokeWidth="2" />
                        <circle cx="280" cy="120" r="20" fill="var(--color-surface-elevated)" stroke="var(--color-border-medium)" strokeWidth="2" />
                        <circle cx="280" cy="200" r="20" fill="var(--color-surface-elevated)" stroke="var(--color-border-medium)" strokeWidth="2" />
                        <circle cx="160" cy="280" r="20" fill="var(--color-surface-elevated)" stroke="var(--color-border-medium)" strokeWidth="2" />
                        <circle cx="40" cy="200" r="20" fill="var(--color-surface-elevated)" stroke="var(--color-border-medium)" strokeWidth="2" />
                        <circle cx="40" cy="120" r="20" fill="var(--color-surface-elevated)" stroke="var(--color-border-medium)" strokeWidth="2" />
                      </g>
                    </svg>
                  </div>
                </div>
                
                {/* Geometric frame */}
                <div className="absolute inset-0 border border-border-light rounded-[40px]" />
                <div className="absolute inset-4 border border-border-light/50 rounded-[36px]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Challenge Categories */}
      <section className="py-24 lg:py-32 bg-bg-main">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-heading font-semibold text-4xl sm:text-5xl text-text-primary mb-6">Challenge Categories</h2>
            <p className="text-lg text-text-secondary">Aligned with UN Sustainable Development Goals — every challenge maps to measurable global targets.</p>
            <div className="editorial-divider editorial-divider-centered mt-8" />
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.key}
                href={`/challenges?category=${cat.key}`}
                className="group CardElevated p-8 text-center transition-all duration-300 hover:shadow-[var(--shadow-elevated)] hover:-translate-y-1"
              >
                <div className="h-16 w-16 rounded-xl bg-surface-secondary border border-border-light flex items-center justify-center mx-auto mb-6 text-text-primary group-hover:bg-text-primary group-hover:text-surface-elevated group-hover:border-text-primary transition-all duration-300">
                  {cat.icon}
                </div>
                <h3 className="font-heading font-semibold text-xl text-text-primary mb-3">{cat.label}</h3>
                <p className="text-xs text-text-muted flex flex-wrap gap-1 justify-center">
                  {cat.sdg.map((sdg) => (
                    <span key={sdg} className="px-2 py-1 bg-bg-muted border border-border-light rounded-full text-text-muted">{sdg}</span>
                  ))}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Impact Stats */}
      <section className="py-24 lg:py-32 bg-bg-secondary border-y border-border-light">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2">
              <h2 className="font-heading font-semibold text-4xl sm:text-5xl text-text-primary mb-6">Measurable Impact, Real Change</h2>
              <p className="text-lg text-text-secondary mb-8 max-w-xl">
                Every challenge solved creates ripples of change across communities. Track the collective impact of collaborative problem-solving.
              </p>
              <div className="grid grid-cols-2 gap-6">
                <div className="p-6 bg-surface-primary border border-border-light rounded-2xl">
                  <div className="font-heading font-semibold text-4xl text-text-primary mb-1">94%</div>
                  <div className="text-text-secondary">Challenge Completion Rate</div>
                </div>
                <div className="p-6 bg-surface-primary border border-border-light rounded-2xl">
                  <div className="font-heading font-semibold text-4xl text-text-primary mb-1">2.3K+</div>
                  <div className="text-text-secondary">Solutions Deployed</div>
                </div>
                <div className="p-6 bg-surface-primary border border-border-light rounded-2xl">
                  <div className="font-heading font-semibold text-4xl text-text-primary mb-1">180+</div>
                  <div className="text-text-secondary">University Partners</div>
                </div>
                <div className="p-6 bg-surface-primary border border-border-light rounded-2xl">
                  <div className="font-heading font-semibold text-4xl text-text-primary mb-1">45+</div>
                  <div className="text-text-secondary">Industry Collaborators</div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="aspect-square max-w-lg mx-auto">
                <div className="relative h-full w-full rounded-[40px] border border-border-light overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-surface-primary to-bg-muted" />
                  <div className="relative h-full w-full p-8 flex flex-col justify-between">
                    <div className="text-text-muted text-sm font-medium">LIVE IMPACT FEED</div>
                    <div className="space-y-4">
                      {["Clean water access in rural Kenya", "Urban heat mapping in Mumbai", "Digital literacy for seniors in Brazil", "Sustainable agriculture in Vietnam"].map((item, i) => (
                        <div key={i} className="flex items-center gap-4 p-4 bg-surface-elevated border border-border-light rounded-xl transition-all duration-300 hover:border-border-medium">
                          <div className="h-10 w-10 rounded-lg bg-bg-muted flex items-center justify-center">
                            <CheckCircle className="h-5 w-5 text-success" />
                          </div>
                          <span className="text-text-secondary">{item}</span>
                        </div>
                      ))}
                    </div>
                    <div className="pt-4 border-t border-border-light">
                      <Button asChild variant="ghost" className="w-full justify-start gap-2 text-text-secondary hover:text-text-primary">
                        <Link href="/impact">View All Impact <ArrowRight className="h-4 w-4" /></Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Partners */}
      <section className="py-20 bg-bg-main">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-heading font-semibold text-4xl sm:text-5xl text-text-primary mb-4">Trusted by Leading Institutions</h2>
            <p className="text-text-secondary">Universities, research centers, and industry partners worldwide.</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-12 opacity-40 transition-opacity duration-300 hover:opacity-100">
            {["MIT", "Stanford", "ETH Zurich", "TU Munich", "IIT Delhi", "National University of Singapore", "Google Research", "Microsoft Research", "World Bank", "UNDP"].map((org) => (
              <span key={org} className="font-heading font-medium text-lg text-text-muted hover:text-text-primary transition-colors">{org}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 lg:py-32 bg-text-primary relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="geometric-accent geometric-accent-corner-tl border-surface-elevated/20" />
          <div className="geometric-accent geometric-accent-corner-br border-surface-elevated/20" />
        </div>
        <div className="relative mx-auto max-w-4xl px-4 text-center">
          <h2 className="font-heading font-semibold text-4xl sm:text-5xl lg:text-6xl text-surface-elevated mb-6">Ready to Make an Impact?</h2>
          <p className="text-lg sm:text-xl text-surface-elevated/80 mb-10 max-w-2xl mx-auto">Join thousands of students solving real challenges. Or post your organization&apos;s problem today.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button asChild size="lg" variant="secondary" className="w-full sm:w-auto min-w-[200px] gap-2 bg-surface-elevated hover:bg-surface-elevated/90 border-2 border-surface-elevated/50">
              <Link href="/signup">Get Started Free <ArrowRight className="h-5 w-5" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="w-full sm:w-auto min-w-[200px] gap-2 border-2 border-surface-elevated text-surface-elevated hover:bg-surface-elevated/10">
              <Link href="/challenges">Browse Challenges</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}