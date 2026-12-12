import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { Calendar, Users, Search, Lightbulb, ArrowRight } from "lucide-react";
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

const statusLabels: Record<ChallengeStatus, { label: string; variant: "success" | "warning" | "default" }> = {
  OPEN: { label: "Open", variant: "success" },
  IN_PROGRESS: { label: "In Progress", variant: "warning" },
  COMPLETED: { label: "Completed", variant: "default" },
};

export const dynamic = "force-dynamic";

export default async function ChallengesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; status?: string; q?: string }>;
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

  const challenges = await prisma.challenge.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      poster: { select: { name: true, orgName: true } },
      _count: { select: { teams: true } },
    },
  });

  const categories = Object.entries(categoryLabels) as [ChallengeCategory, string][];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Challenges</h1>
          <p className="text-slate-600 mt-1">Browse societal problems posted by universities and industry.</p>
        </div>
        <Button asChild>
          <Link href="/challenges/new">Post a Challenge</Link>
        </Button>
      </div>

      {/* Filters */}
      <form className="flex flex-col sm:flex-row gap-3 mb-8" role="search">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" aria-hidden="true" />
          <input
            name="q"
            defaultValue={params.q}
            placeholder="Search challenges..."
            className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
          />
        </div>
        <select
          name="category"
          defaultValue={params.category}
          className="px-4 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {categories.map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
        <select
          name="status"
          defaultValue={params.status}
          className="px-4 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
        </select>
        <Button type="submit" variant="secondary">Filter</Button>
      </form>

      {challenges.length === 0 ? (
        <EmptyState
          icon={<Lightbulb className="h-12 w-12" />}
          title="No challenges found"
          description="Try adjusting your filters, or be the first to post a challenge."
          action={{ label: "Post a Challenge", href: "/challenges/new" }}
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {challenges.map((challenge) => {
            const deadline = new Date(challenge.deadline);
            const daysLeft = Math.ceil((deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
            return (
              <Link key={challenge.id} href={`/challenges/${challenge.id}`}>
                <Card className="h-full hover:shadow-md transition-shadow group">
                  <CardContent className="p-6 flex flex-col h-full">
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant={statusLabels[challenge.status].variant}>
                        {statusLabels[challenge.status].label}
                      </Badge>
                      <Badge variant="outline">{categoryLabels[challenge.category]}</Badge>
                    </div>
                    <h2 className="font-semibold text-slate-900 mb-2 group-hover:text-amber-600 transition-colors line-clamp-2">
                      {challenge.title}
                    </h2>
                    <p className="text-sm text-slate-600 mb-4 line-clamp-3 flex-1">{challenge.summary}</p>
                    <div className="flex items-center justify-between text-xs text-slate-500 pt-4 border-t border-slate-100">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {daysLeft > 0 ? `${daysLeft}d left` : "Closed"}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        {challenge._count.teams} teams
                      </span>
                      <span>SDG {challenge.sdg}</span>
                    </div>
                    <div className="mt-3 text-xs text-slate-400">
                      {challenge.poster.orgName || challenge.poster.name}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}