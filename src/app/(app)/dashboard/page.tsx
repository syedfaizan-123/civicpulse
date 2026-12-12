import Link from "next/link";
import { requireSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Users, Lightbulb, FileText, Trophy, ArrowRight, Inbox } from "lucide-react";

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
            challenge: { select: { id: true, title: true, status: true, deadline: true } },
            members: { include: { user: { select: { name: true } } } },
            submissions: true,
          },
        },
      },
      orderBy: { joinedAt: "desc" },
    });

    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Welcome back, {session.name.split(" ")[0]}</h1>
          <p className="text-slate-600 mt-1">Your teams and submissions.</p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          <StatCard label="Teams joined" value={memberships.length} icon={<Users className="h-5 w-5" />} />
          <StatCard label="Active challenges" value={memberships.filter((m) => m.team.challenge.status === "OPEN").length} icon={<Lightbulb className="h-5 w-5" />} />
          <StatCard label="Submissions" value={memberships.reduce((n, m) => n + m.team.submissions.length, 0)} icon={<FileText className="h-5 w-5" />} />
        </div>

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-slate-900">My Teams</h2>
          <Link href="/challenges"><Button variant="outline" size="sm">Find a Challenge <ArrowRight className="h-4 w-4" /></Button></Link>
        </div>

        {memberships.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Inbox className="h-12 w-12 text-slate-300 mx-auto mb-4" />
              <h3 className="font-medium text-slate-900 mb-1">No teams yet</h3>
              <p className="text-sm text-slate-500 mb-6">Browse challenges and join a team to get started.</p>
              <Link href="/challenges"><Button>Explore Challenges</Button></Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {memberships.map(({ team }) => {
              const sub = team.submissions[0];
              return (
                <Card key={team.id}>
                  <CardContent className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-slate-900">{team.challenge.title}</h3>
                          <Badge variant={team.challenge.status === "OPEN" ? "success" : "default"}>{team.challenge.status}</Badge>
                        </div>
                        <p className="text-sm text-slate-500">
                          Team <span className="font-medium text-slate-700">{team.name}</span> · {team.members.length} members ·{" "}
                          {team.members.map((m) => m.user.name.split(" ")[0]).join(", ")}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          Deadline {new Date(team.challenge.deadline).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {sub ? (
                          <>
                            <Badge variant={sub.status === "SELECTED" ? "success" : "warning"}>{sub.status}</Badge>
                            <Link href={`/submissions/${sub.id}`}><Button size="sm" variant="outline">View Submission</Button></Link>
                          </>
                        ) : (
                          <Link href={`/challenges/${team.challenge.id}`}><Button size="sm">Submit Solution</Button></Link>
                        )}
                        <Link href={`/challenges/${team.challenge.id}`}><Button size="sm" variant="ghost">Open</Button></Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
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
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Welcome back, {session.name.split(" ")[0]}</h1>
          <p className="text-slate-600 mt-1">{session.orgName || "Your organization"}</p>
        </div>
        <Link href="/challenges/new"><Button>Post a Challenge</Button></Link>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <StatCard label="Challenges posted" value={challenges.length} icon={<Lightbulb className="h-5 w-5" />} />
        <StatCard label="Pending reviews" value={pending} icon={<Inbox className="h-5 w-5" />} />
        <StatCard label="Selected solutions" value={selected} icon={<Trophy className="h-5 w-5" />} />
      </div>

      {challenges.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Lightbulb className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <h3 className="font-medium text-slate-900 mb-1">No challenges posted</h3>
            <p className="text-sm text-slate-500 mb-6">Post your first societal challenge to start receiving student solutions.</p>
            <Link href="/challenges/new"><Button>Post a Challenge</Button></Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {challenges.map((challenge) => {
            const subs = challenge.teams.flatMap((t) => t.submissions);
            return (
              <Card key={challenge.id}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <Link href={`/challenges/${challenge.id}`} className="font-semibold text-slate-900 hover:text-amber-600">
                      {challenge.title}
                    </Link>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {challenge._count.teams} teams · {subs.length} submissions · deadline {new Date(challenge.deadline).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </p>
                  </div>
                  <Badge variant={challenge.status === "OPEN" ? "success" : "default"}>{challenge.status}</Badge>
                </CardHeader>
                <CardContent>
                  {subs.length === 0 ? (
                    <p className="text-sm text-slate-500 py-2">No submissions yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {subs.map((sub) => (
                        <div key={sub.id} className="py-3 flex items-center justify-between gap-4">
                          <div>
                            <p className="text-sm font-medium text-slate-900">{sub.title}</p>
                            <p className="text-xs text-slate-500">
                              {challenge.teams.find((t) => t.id === sub.teamId)?.name} · {sub.status}
                            </p>
                          </div>
                          <Link href={`/submissions/${sub.id}`}>
                            <Button size="sm" variant={sub.status === "SUBMITTED" ? "primary" : "outline"}>
                              {sub.status === "SUBMITTED" ? "Review" : "View"}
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
  );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
  return (
    <Card>
      <CardContent className="p-5 flex items-center gap-4">
        <div className="h-10 w-10 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
          {icon}
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-900">{value}</p>
          <p className="text-xs text-slate-500">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}