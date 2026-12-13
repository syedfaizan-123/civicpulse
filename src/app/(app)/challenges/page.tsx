import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { StyledLink } from "@/components/ui/StyledLink";
import { Input } from "@/components/ui/Input";
import { Calendar, Users, Lightbulb, ChevronDown, Filter } from "lucide-react";
import type { ChallengeCategory, ChallengeStatus } from "@prisma/client";

const categoryLabels: Record<ChallengeCategory, string> = {
  SUSTAINABILITY: "Sustainability",
  EDUCATION: "Education",
  HEALTH: "Health",
  ACCESSIBILITY: "Accessibility",
  AGRICULTURE: "Agriculture",
  URBAN_INFRASTRUCTURE: "Urban Infrastructure",
  DIGITAL_INCLUSION: "Digital Inclusion",
};

const statusLabels: Record<ChallengeStatus, { label: string; variant: "success" | "warning" | "default" | "info" }> = {
  OPEN: { label: "Open", variant: "success" },
  IN_PROGRESS: { label: "In Progress", variant: "warning" },
  COMPLETED: { label: "Completed", variant: "info" },
};

const sortOptions = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "deadline", label: "Deadline Soonest" },
  { value: "teams", label: "Most Teams" },
];

export const dynamic = "force-dynamic";

export default async function ChallengesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; status?: string; q?: string; sort?: string }>;
}) {
  const params = await searchParams;
  const where: Record<string, unknown> = {};

  if (params.category) where.category = params.category;
  if (params.status) where.status = params.status;
  if (params.q) {
    where.OR = [
      { title: { contains: params.q, mode: "insensitive" } },
      { summary: { contains: params.q, mode: "insensitive" } },
    ];
  }

  const orderBy: Record<string, unknown> = {};
  switch (params.sort) {
    case "oldest": orderBy.createdAt = "asc"; break;
    case "deadline": orderBy.deadline = "asc"; break;
    case "teams": orderBy.teams = { _count: "desc" }; break;
    default: orderBy.createdAt = "desc";
  }

  const challenges = await prisma.challenge.findMany({
    where,
    orderBy,
    include: {
      poster: { select: { name: true, orgName: true } },
      _count: { select: { teams: true } },
    },
  });

  const categories = Object.entries(categoryLabels) as [ChallengeCategory, string][];

  return (
    <div className="min-h-screen bg-bg-main">
      {/* Page Header */}
      <section className="bg-bg-secondary border-b border-border-light py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="font-heading font-semibold text-4xl sm:text-5xl text-text-primary mb-4">Discover Challenges</h1>
            <p className="text-lg text-text-secondary">Browse societal problems posted by universities and industry. Filter, search, and find where you can make an impact.</p>
          </div>
        </div>
      </section>

      {/* Filters & Search */}
      <section className="py-8 lg:py-12 bg-bg-main">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <form className="space-y-6 lg:space-y-0 lg:flex lg:items-end lg:gap-6" role="search">
            {/* Search */}
            <div className="lg:flex-1">
              <label htmlFor="search" className="sr-only">Search challenges</label>
              <div className="relative">
                <Lightbulb className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-text-muted" aria-hidden="true" />
                <Input
                  id="search"
                  name="q"
                  defaultValue={params.q}
                  placeholder="Search challenges by title, description..."
                  className="pl-12 pr-4 py-3.5"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="lg:w-56">
              <label htmlFor="category" className="sr-only">Filter by category</label>
              <div className="relative">
                <select
                  id="category"
                  name="category"
                  defaultValue={params.category}
                  className="w-full appearance-none px-4 py-3.5 pr-10 text-sm bg-surface-elevated border border-border-medium rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-text-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-elevated hover:border-border-dark transition-colors duration-200 cursor-pointer"
                >
                  <option value="">All Categories</option>
                  {categories.map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-muted pointer-events-none" aria-hidden="true" />
              </div>
            </div>

            {/* Status Filter */}
            <div className="lg:w-48">
              <label htmlFor="status" className="sr-only">Filter by status</label>
              <div className="relative">
                <select
                  id="status"
                  name="status"
                  defaultValue={params.status}
                  className="w-full appearance-none px-4 py-3.5 pr-10 text-sm bg-surface-elevated border border-border-medium rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-text-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-elevated hover:border-border-dark transition-colors duration-200 cursor-pointer"
                >
                  <option value="">All Statuses</option>
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-muted pointer-events-none" aria-hidden="true" />
              </div>
            </div>

            {/* Sort */}
            <div className="lg:w-48">
              <label htmlFor="sort" className="sr-only">Sort by</label>
              <div className="relative">
                <select
                  id="sort"
                  name="sort"
                  defaultValue={params.sort}
                  className="w-full appearance-none px-4 py-3.5 pr-10 text-sm bg-surface-elevated border border-border-medium rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-text-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-elevated hover:border-border-dark transition-colors duration-200 cursor-pointer"
                >
                  {sortOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-muted pointer-events-none" aria-hidden="true" />
              </div>
            </div>

            {/* Clear Filters */}
            {(params.category || params.status || params.q) && (
              <Link
                href="/challenges"
                className="px-5 py-3.5 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-bg-muted rounded-xl transition-all duration-200 whitespace-nowrap"
              >
                <Filter className="h-4 w-4 mr-2" aria-hidden="true" />
                Clear
              </Link>
            )}
          </form>
        </div>
      </section>

      {/* Results */}
      <section className="py-8 lg:py-16 bg-bg-main">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <p className="text-text-secondary">
              {challenges.length === 1 ? "1 challenge found" : `${challenges.length} challenges found`}
            </p>
            <StyledLink href="/challenges/new" variant="primary" size="sm" className="gap-2">
              <Lightbulb className="h-4 w-4" aria-hidden="true" />
              Post a Challenge
            </StyledLink>
          </div>

          {challenges.length === 0 ? (
            <EmptyState
              icon={<Lightbulb className="h-16 w-16" />}
              title="No challenges found"
              description="Try adjusting your filters or search terms, or be the first to post a challenge."
              action={{ label: "Post a Challenge", href: "/challenges/new" }}
            />
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(() => {
                const now = new Date();
                return challenges.map((challenge) => {
                  const deadline = new Date(challenge.deadline);
                  const daysLeft = Math.ceil((new Date(challenge.deadline).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                  const statusInfo = statusLabels[challenge.status];
                return (
                  <Link key={challenge.id} href={`/challenges/${challenge.id}`} className="block">
                    <Card className="h-full group transition-all duration-300 hover:shadow-[var(--shadow-elevated)] hover:-translate-y-1">
                      <CardContent className="p-6 flex flex-col h-full">
                        {/* Status & Category Badges */}
                        <div className="flex flex-wrap items-center gap-2 mb-4">
                          <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                          <Badge variant="outline">{categoryLabels[challenge.category]}</Badge>
                        </div>

                        {/* Title */}
                        <h2 className="font-heading font-semibold text-xl text-text-primary mb-3 group-hover:text-text-primary/80 transition-colors line-clamp-2">
                          {challenge.title}
                        </h2>

                        {/* Summary */}
                        <p className="text-text-secondary mb-5 line-clamp-3 flex-1">{challenge.summary}</p>

                        {/* Meta Footer */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border-light">
                          <div className="flex flex-wrap items-center gap-4 text-sm text-text-muted">
                            <span className="flex items-center gap-1.5">
                              <Calendar className="h-4 w-4" aria-hidden="true" />
                              {daysLeft > 0 ? `${daysLeft}d left` : "Closed"}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Users className="h-4 w-4" aria-hidden="true" />
                              {challenge._count.teams} team{challenge._count.teams !== 1 ? "s" : ""}
                            </span>
                            <span className="flex items-center gap-1.5 text-text-primary font-medium">
                              SDG {challenge.sdg}
                            </span>
                          </div>
                          <span className="text-xs text-text-muted">
                            {challenge.poster.orgName || challenge.poster.name}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          }
        </div>
      </section>
    </div>
  );
}