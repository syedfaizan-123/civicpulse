import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Calendar, Users, Building2, ArrowLeft, Trophy, FileText } from "lucide-react";
import type { ChallengeCategory, ChallengeStatus } from "@prisma/client";
import JoinTeamForm from "./JoinTeamForm";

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

export default async function ChallengeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();

  const challenge = await prisma.challenge.findUnique({
    where: { id },
    include: {
      poster: { select: { id: true, name: true, orgName: true, role: true } },
      teams: {
        include: {
          lead: { select: { id: true, name: true } },
          members: { include: { user: { select: { id: true, name: true } } } },
          submissions: {
            select: {
              id: true,
              title: true,
              status: true,
              submittedAt: true,
              review: { select: { score: true, decision: true } },
            },
            orderBy: { submittedAt: "desc" },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!challenge) notFound();

  const submissions = challenge.teams
    .flatMap((team) => team.submissions.map((submission) => ({ ...submission, team })))
    .sort((a, b) => (b.submittedAt?.getTime() ?? 0) - (a.submittedAt?.getTime() ?? 0));

  const isPoster = session?.id === challenge.posterId;
  const myTeam = session
    ? challenge.teams.find((t) => t.members.some((m) => m.user.id === session.id))
    : null;
  const daysLeft = Math.ceil((new Date(challenge.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <Link href="/challenges" className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 mb-6">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to challenges
      </Link>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main */}
        <div className="lg:col-span-2 space-y-8">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <Badge variant={statusLabels[challenge.status].variant}>{statusLabels[challenge.status].label}</Badge>
              <Badge variant="outline">{categoryLabels[challenge.category]}</Badge>
              <Badge variant="default">SDG {challenge.sdg}</Badge>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">{challenge.title}</h1>
            <p className="text-lg text-slate-600 leading-relaxed">{challenge.summary}</p>
          </div>

          <Card>
            <CardHeader>
              <h2 className="font-semibold text-slate-900">Challenge Brief</h2>
            </CardHeader>
            <CardContent>
              <div className="prose prose-slate max-w-none whitespace-pre-wrap text-slate-700 leading-relaxed">
                {challenge.description}
              </div>
            </CardContent>
          </Card>

          {/* Teams */}
          <div>
            <h2 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Users className="h-5 w-5 text-amber-600" aria-hidden="true" />
              Teams ({challenge.teams.length})
            </h2>
            {challenge.teams.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-slate-500">
                  No teams yet. {session?.role === "STUDENT" && "Be the first to form one!"}
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {challenge.teams.map((team) => {
                  const full = team.members.length >= team.capacity;
                  const isMember = session && team.members.some((m) => m.user.id === session.id);
                  return (
                    <Card key={team.id}>
                      <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium text-slate-900">{team.name}</h3>
                            {isMember && <Badge variant="success">Your team</Badge>}
                            {full && <Badge variant="warning">Full</Badge>}
                          </div>
                          <p className="text-sm text-slate-500 mt-1">
                            Led by {team.lead.name} · {team.members.length}/{team.capacity} members
                          </p>
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {team.members.map((m) => (
                              <span key={m.user.id} className="text-xs px-2 py-0.5 bg-slate-100 rounded text-slate-600">
                                {m.user.name}
                              </span>
                            ))}
                          </div>
                        </div>
                        {session?.role === "STUDENT" && challenge.status === "OPEN" && !isMember && !full && (
                          <JoinTeamForm teamId={team.id} />
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>

          {/* Submissions */}
          {submissions.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <FileText className="h-5 w-5 text-amber-600" aria-hidden="true" />
                Submitted Solutions ({submissions.length})
              </h2>
              <div className="space-y-3">
                {submissions.map((sub) => (
                  <Card key={sub.id}>
                    <CardContent className="p-4 flex items-center justify-between gap-4">
                      <div>
                        <h3 className="font-medium text-slate-900">{sub.title}</h3>
                        <p className="text-sm text-slate-500">{sub.team.name}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={sub.status === "SELECTED" ? "success" : sub.status === "REVIEWED" ? "warning" : "default"}>
                          {sub.status}
                        </Badge>
                        {sub.review && (
                          <span className="inline-flex items-center gap-1 text-sm font-medium text-amber-700">
                            <Trophy className="h-4 w-4" aria-hidden="true" /> {sub.review.score}/10
                          </span>
                        )}
                        <Link href={`/submissions/${sub.id}`}>
                          <Button size="sm" variant="outline">View</Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          <Card>
            <CardHeader>
              <h2 className="font-semibold text-slate-900">Challenge Details</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-slate-600" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">{challenge.poster.orgName || challenge.poster.name}</p>
                  <p className="text-xs text-slate-500 capitalize">{challenge.poster.role.toLowerCase()} partner</p>
                </div>
              </div>
              <hr className="border-slate-100" />
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-2"><Calendar className="h-4 w-4" /> Deadline</span>
                <span className={`font-medium ${daysLeft <= 7 ? "text-red-600" : "text-slate-900"}`}>
                  {new Date(challenge.deadline).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-2"><Users className="h-4 w-4" /> Teams</span>
                <span className="font-medium text-slate-900">{challenge.teams.length}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Days remaining</span>
                <span className={`font-medium ${daysLeft <= 7 ? "text-red-600" : "text-slate-900"}`}>
                  {daysLeft > 0 ? daysLeft : "Closed"}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          {!session && (
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-sm text-slate-600 mb-4">Sign in to join a team or submit a solution.</p>
                <Link href="/login"><Button className="w-full">Sign In</Button></Link>
              </CardContent>
            </Card>
          )}

          {session?.role === "STUDENT" && challenge.status === "OPEN" && !myTeam && (
            <Card>
              <CardHeader><h2 className="font-semibold text-slate-900">Form a New Team</h2></CardHeader>
              <CardContent>
                <JoinTeamForm challengeId={challenge.id} createNew />
              </CardContent>
            </Card>
          )}

          {myTeam && (
            <Card>
              <CardContent className="p-6">
                <p className="text-sm font-medium text-slate-900 mb-1">You&apos;re on {myTeam.name}</p>
                <p className="text-xs text-slate-500 mb-4">{myTeam.members.length}/{myTeam.capacity} members</p>
                {myTeam.submissions[0] ? (
                  <Link href={`/submissions/${myTeam.submissions[0].id}`}>
                    <Button className="w-full" variant="outline">View Submission</Button>
                  </Link>
                ) : myTeam.lead.id === session?.id ? (
                  <Link href={`/challenges/${challenge.id}/submit?team=${myTeam.id}`}>
                    <Button className="w-full">Submit Solution</Button>
                  </Link>
                ) : (
                  <p className="text-xs text-slate-500">Only the team lead can submit.</p>
                )}
              </CardContent>
            </Card>
          )}

          {isPoster && (
            <Card>
              <CardContent className="p-6">
                <p className="text-sm font-medium text-slate-900 mb-2">You posted this challenge</p>
                <Link href="/dashboard"><Button variant="outline" className="w-full">Manage in Dashboard</Button></Link>
              </CardContent>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}