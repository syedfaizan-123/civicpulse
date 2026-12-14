import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Lightbulb, Users, FileText, Building2, Trophy, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ImpactPage() {
  const [challenges, students, teams, submissions, institutions, selected] = await Promise.all([
    prisma.challenge.count(),
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.team.count(),
    prisma.submission.count(),
    prisma.user.count({ where: { role: { in: ["UNIVERSITY", "INDUSTRY"] } } }),
    prisma.submission.count({ where: { status: "SELECTED" } }),
  ]);

  const recent = await prisma.submission.findMany({
    where: { status: { in: ["SUBMITTED", "REVIEWED", "SELECTED"] } },
    orderBy: { submittedAt: "desc" },
    take: 6,
    include: {
      team: { include: { challenge: { select: { id: true, title: true } } } },
      review: { select: { score: true } },
    },
  });

  const stats = [
    { label: "Challenges", value: challenges, icon: Lightbulb },
    { label: "Students", value: students, icon: Users },
    { label: "Teams", value: teams, icon: Users },
    { label: "Solutions", value: submissions, icon: FileText },
    { label: "Institutions", value: institutions, icon: Building2 },
    { label: "Selected", value: selected, icon: Trophy },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3">Our Impact</h1>
        <p className="text-lg text-slate-600">
          Real numbers from the platform — every challenge posted and every solution submitted moves a societal problem forward.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-14">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-5 text-center">
              <stat.icon className="h-5 w-5 text-amber-600 mx-auto mb-2" aria-hidden="true" />
              <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-slate-900">Recent Solutions</h2>
        <Link href="/challenges" className="inline-flex items-center gap-1 text-sm font-medium text-amber-700 hover:underline">
          Browse challenges <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {recent.length === 0 ? (
        <Card><CardContent className="py-10 text-center text-slate-500">No solutions submitted yet.</CardContent></Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {recent.map((sub) => (
            <Link key={sub.id} href={`/submissions/${sub.id}`}>
              <Card className="h-full hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant={sub.status === "SELECTED" ? "success" : sub.status === "REVIEWED" ? "warning" : "default"}>
                      {sub.status}
                    </Badge>
                    {sub.review && (
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-amber-700">
                        <Trophy className="h-4 w-4" aria-hidden="true" /> {sub.review.score}/10
                      </span>
                    )}
                  </div>
                  <h3 className="font-medium text-slate-900 mb-1">{sub.title}</h3>
                  <p className="text-sm text-slate-500 line-clamp-2">{sub.team?.challenge.title || 'Challenge'}</p>
                  <p className="text-xs text-slate-400 mt-3">Team {sub.team?.name || 'Individual'}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}