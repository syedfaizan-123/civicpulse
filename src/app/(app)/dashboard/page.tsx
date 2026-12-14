import Link from "next/link";
import { requireSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StyledLink } from "@/components/ui/StyledLink";
import { Input } from "@/components/ui/Input";
import { Users, Lightbulb, FileText, Trophy, ArrowRight, Inbox, Clock, Flag, CheckCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await requireSession();
  const isStudent = session.role === "STUDENT";

  if (isStudent) {
    const memberships = await prisma.teamMember.findMany({
      where: { userId: session.id },
      include: {
        team: {
          include: {
            challenge: { select: { id: true, title: true, status: true, deadline: true, category: true, sdg: true } },
            members: { include: { user: { select: { name: true } } } },
            submissions: true,
          },
        },
      },
      orderBy: { joinedAt: "desc" },
    });

    return (
      <div className="min-h-screen bg-bg-main">
        {/* Header */}
        <section className="bg-bg-secondary border-b border-border-light py-12 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <h1 className="font-heading font-semibold text-4xl sm:text-5xl text-text-primary mb-3">Welcome back, {session.name.split(" ")[0]}</h1>
              <p className="text-lg text-text-secondary">Your teams, submissions, and progress at a glance.</p>
            </div>
            <StyledLink href="/challenges/new" variant="primary" className="gap-2 whitespace-nowrap">
              <Lightbulb className="h-5 w-5" />
              Post a Challenge
            </StyledLink>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
          {/* Stats */}
          <div className="grid sm:grid-cols-3 gap-6 mb-10 lg:mb-16">
            <Card className="bg-surface-primary border-border-light">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="h-14 w-14 rounded-xl bg-surface-secondary border border-border-light flex items-center justify-center">
                  <Users className="h-7 w-7 text-text-primary" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-heading font-semibold text-3xl text-text-primary">{memberships.length}</p>
                  <p className="text-sm text-text-muted">Teams Joined</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-surface-primary border-border-light">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="h-14 w-14 rounded-xl bg-surface-secondary border border-border-light flex items-center justify-center">
                  <Lightbulb className="h-7 w-7 text-text-primary" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-heading font-semibold text-3xl text-text-primary">
                    {memberships.filter((m) => m.team.challenge.status === "OPEN").length}
                  </p>
                  <p className="text-sm text-text-muted">Active Challenges</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-surface-primary border-border-light">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="h-14 w-14 rounded-xl bg-surface-secondary border border-border-light flex items-center justify-center">
                  <FileText className="h-7 w-7 text-text-primary" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-heading font-semibold text-3xl text-text-primary">
                    {memberships.reduce((n, m) => n + m.team.submissions.length, 0)}
                  </p>
                  <p className="text-sm text-text-muted">Total Submissions</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* My Teams */}
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-heading font-semibold text-2xl text-text-primary">My Teams</h2>
            <StyledLink href="/challenges" variant="outline" size="sm" className="gap-2">
              Find a Challenge
              <ArrowRight className="h-4 w-4" />
            </StyledLink>
          </div>

          {memberships.length === 0 ? (
            <Card className="bg-bg-secondary border-border-light">
              <CardContent className="py-16 text-center">
                <Inbox className="h-16 w-16 text-text-muted mx-auto mb-6" aria-hidden="true" />
                <h3 className="font-heading font-semibold text-xl text-text-primary mb-3">No Teams Yet</h3>
                <p className="text-text-secondary mb-8 max-w-md mx-auto">Browse challenges and join a team to start making an impact.</p>
                <StyledLink href="/challenges" variant="primary" className="gap-2">
                  Explore Challenges
                  <ArrowRight className="h-4 w-4" />
                </StyledLink>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {(() => {
                const now = new Date();
                return memberships.map(({ team }) => {
                  const sub = team.submissions[0];
                  const challenge = team.challenge;
                  const daysLeft = Math.ceil((new Date(challenge.deadline).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                  const statusInfo = challenge.status === "OPEN" ? { label: "Open", variant: "success" as const } :
                                   challenge.status === "IN_PROGRESS" ? { label: "In Progress", variant: "warning" as const } :
                                   { label: "Completed", variant: "info" as const };

                  return (
                    <Card key={team.id} className="group transition-all duration-300 hover:shadow-[var(--shadow-soft)]">
                      <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <h3 className="font-heading font-semibold text-lg text-text-primary truncate">{challenge.title}</h3>
                            <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                            <Badge variant="outline">SDG {challenge.sdg}</Badge>
                          </div>
                          <p className="text-sm text-text-secondary mb-2">
                            Team <span className="font-medium text-text-primary">{team.name}</span> · {team.members.length} members
                          </p>
                          <div className="flex flex-wrap items-center gap-4 text-sm text-text-muted">
                            <span className="flex items-center gap-1.5">
                              <Clock className="h-4 w-4" aria-hidden="true" />
                              {daysLeft > 0 ? `${daysLeft}d left` : "Deadline passed"}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Users className="h-4 w-4" aria-hidden="true" />
                              {team.members.map((m) => m.user.name.split(" ")[0]).join(", ")}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 sm:flex-shrink-0">
                          {sub ? (
                            <>
                              <Badge variant={sub.status === "SELECTED" ? "success" : sub.status === "REVIEWED" ? "warning" : "default"}>
                                {sub.status}
                              </Badge>
                              <Link href={`/submissions/${sub.id}`}>
                                <Button variant="outline" size="sm">View Submission</Button>
                              </Link>
                            </>
                          ) : (
                            <Link href={`/challenges/${challenge.id}`}>
                              <Button size="sm" variant="primary" className="gap-2">
                                <FileText className="h-4 w-4" />
                                Submit Solution
                              </Button>
                            </Link>
                          )}
                          <Link href={`/challenges/${challenge.id}`}>
                            <Button size="sm" variant="ghost">Open Challenge</Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              })()}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Org dashboard
  const challenges = await prisma.challenge.findMany({
    where: { posterId: session.id },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { teams: true } },
      teams: {
        include: {
          members: true,
          submissions: true,
        },
      },
    },
  });

  const submissions = challenges.flatMap((c) =>
    c.teams.flatMap((t) => t.submissions.map((s) => ({ ...s, challenge: c, team: t })))
  );
  const pending = submissions.filter((s) => s.status === "SUBMITTED").length;
  const selected = submissions.filter((s) => s.status === "SELECTED").length;

  return (
    <div className="min-h-screen bg-bg-main">
      {/* Header */}
      <section className="bg-bg-secondary border-b border-border-light py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="font-heading font-semibold text-4xl sm:text-5xl text-text-primary mb-2">Welcome back, {session.name.split(" ")[0]}</h1>
              <p className="text-lg text-text-secondary">{session.orgName || "Your organization"}</p>
            </div>
            <StyledLink href="/challenges/new" variant="primary" className="gap-2">
              <Lightbulb className="h-5 w-5" />
              Post a Challenge
            </StyledLink>
          </div>

          {/* Stats */}
          <div className="grid sm:grid-cols-3 gap-6">
            <Card className="bg-surface-primary border-border-light">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="h-14 w-14 rounded-xl bg-surface-secondary border border-border-light flex items-center justify-center">
                  <Lightbulb className="h-7 w-7 text-text-primary" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-heading font-semibold text-3xl text-text-primary">{challenges.length}</p>
                  <p className="text-sm text-text-muted">Challenges Posted</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-surface-primary border-border-light">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="h-14 w-14 rounded-xl bg-surface-secondary border border-border-light flex items-center justify-center">
                  <Inbox className="h-7 w-7 text-text-primary" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-heading font-semibold text-3xl text-text-primary">{pending}</p>
                  <p className="text-sm text-text-muted">Pending Reviews</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-surface-primary border-border-light">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="h-14 w-14 rounded-xl bg-surface-secondary border border-border-light flex items-center justify-center">
                  <Trophy className="h-7 w-7 text-text-primary" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-heading font-semibold text-3xl text-text-primary">{selected}</p>
                  <p className="text-sm text-text-muted">Selected Solutions</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {challenges.length === 0 ? (
          <Card className="bg-bg-secondary border-border-light">
            <CardContent className="py-16 text-center">
              <Lightbulb className="h-16 w-16 text-text-muted mx-auto mb-6" aria-hidden="true" />
              <h3 className="font-heading font-semibold text-xl text-text-primary mb-3">No Challenges Posted</h3>
              <p className="text-text-secondary mb-8 max-w-md mx-auto">Post your first societal challenge to start receiving student solutions.</p>
              <StyledLink href="/challenges/new" variant="primary" className="gap-2">
                Post a Challenge
                <ArrowRight className="h-4 w-4" />
              </StyledLink>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {challenges.map((challenge) => {
              const subs = challenge.teams.flatMap((t) => t.submissions);
              const statusInfo = challenge.status === "OPEN" ? { label: "Open", variant: "success" as const } :
                               challenge.status === "IN_PROGRESS" ? { label: "In Progress", variant: "warning" as const } :
                               { label: "Completed", variant: "info" as const };

              return (
                <Card key={challenge.id} className="group transition-all duration-300 hover:shadow-[var(--shadow-soft)]">
                  <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-0">
                    <div>
                      <Link href={`/challenges/${challenge.id}`} className="font-heading font-semibold text-xl text-text-primary hover:text-text-primary/80 transition-colors">
                        {challenge.title}
                      </Link>
                      <p className="text-sm text-text-secondary mt-1">
                        {challenge._count.teams} teams · {subs.length} submissions · Deadline {new Date(challenge.deadline).toLocaleDateString("en-US", { day: "numeric", month: "short" })}
                      </p>
                    </div>
                    <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                  </CardHeader>
                  <CardContent>
                    {subs.length === 0 ? (
                      <p className="text-text-secondary py-4">No submissions yet.</p>
                    ) : (
                      <div className="divide-y divide-border-light">
                        {subs.map((sub) => (
                          <div key={sub.id} className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-text-primary truncate">{sub.title}</p>
                              <p className="text-sm text-text-secondary">
                                {challenge.teams.find((t) => t.id === sub.teamId)?.name} · {sub.status}
                              </p>
                            </div>
                            <Link href={`/submissions/${sub.id}`}>
                              <Button size="sm" variant={sub.status === "SUBMITTED" ? "primary" : "outline"} className="sm:flex-shrink-0">
                                {sub.status === "SUBMITTED" ? (
                                  <>
                                    <Inbox className="h-4 w-4 mr-2" />
                                    Review
                                  </>
                                ) : (
                                  <>
                                    <FileText className="h-4 w-4 mr-2" />
                                    View
                                  </>
                                )}
                              </Button>
                            </Link>
                          </div>
                        ))}
                      </div>
                      )}
                    </CardContent>
                  </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}