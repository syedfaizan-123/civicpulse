import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StyledLink } from "@/components/ui/StyledLink";
import { Calendar, Users, Building2, ArrowLeft, Trophy, FileText, Clock, Flag, MapPin, Image } from "lucide-react";
import type { ChallengeCategory, ChallengeStatus } from "@prisma/client";
import JoinTeamForm from "./JoinTeamForm";
import ImageGallery from "@/components/ui/ImageGallery";

const categoryLabels: Record<ChallengeCategory, string> = {
  SUSTAINABILITY: "Sustainability",
  EDUCATION: "Education",
  HEALTH: "Health",
  ACCESSIBILITY: "Accessibility",
  AGRICULTURE: "Agriculture",
  URBAN_INFRASTRUCTURE: "Urban Infrastructure",
  DIGITAL_INCLUSION: "Digital Inclusion",
};

const statusLabels: Record<ChallengeStatus, { label: string; variant: "success" | "warning" | "info" }> = {
  OPEN: { label: "Open", variant: "success" },
  IN_PROGRESS: { label: "In Progress", variant: "warning" },
  COMPLETED: { label: "Completed", variant: "info" },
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
      attachments: {
        orderBy: { createdAt: "asc" },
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
  
  // Compute daysLeft once using a stable reference date
  const now = new Date();
  const daysLeft = Math.ceil((new Date(challenge.deadline).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  const statusInfo = statusLabels[challenge.status];

  const hasLocation = challenge.latitude != null && challenge.longitude != null;

  return (
    <div className="min-h-screen bg-bg-main">
      {/* Page Header */}
      <section className="bg-bg-secondary border-b border-border-light py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link href="/challenges" className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors mb-6">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Challenges
          </Link>
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
            <Badge variant="outline">{categoryLabels[challenge.category]}</Badge>
            <Badge variant="default">SDG {challenge.sdg}</Badge>
          </div>
          <h1 className="font-heading font-semibold text-4xl sm:text-5xl text-text-primary mb-4">{challenge.title}</h1>
          <p className="text-lg text-text-secondary leading-relaxed max-w-3xl">{challenge.summary}</p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Problem Evidence Section */}
            {(challenge.attachments.length > 0 || hasLocation) && (
              <section className="space-y-6">
                <h2 className="font-heading font-semibold text-2xl text-text-primary flex items-center gap-3">
                  <Image className="h-6 w-6 text-text-primary" aria-hidden="true" />
                  Problem Evidence
                </h2>

                {/* Problem Images */}
                {challenge.attachments.length > 0 && (
                  <ImageGallery
                    images={challenge.attachments.map((a) => ({
                      id: a.id,
                      key: a.storageKey,
                      filename: a.filename || "image",
                      url: `/api/storage/${a.storageKey}`,
                      mimeType: a.mimeType,
                      size: a.fileSize,
                    }))}
                    title="Problem Images"
                    emptyMessage="No problem images uploaded"
                  />
                )}

                {/* Problem Location */}
                {hasLocation && (
                  <Card>
                    <CardHeader>
                      <h3 className="font-heading font-semibold text-xl text-text-primary flex items-center gap-2">
                        <MapPin className="h-5 w-5 text-text-primary" aria-hidden="true" />
                        Problem Location
                      </h3>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {challenge.address && (
                        <div>
                          <p className="text-xs font-medium text-text-muted uppercase tracking-wider">Street Address</p>
                          <p className="text-text-secondary">{challenge.address}</p>
                        </div>
                      )}
                      <div className="grid sm:grid-cols-3 gap-4">
                        {challenge.city && (
                          <div>
                            <p className="text-xs font-medium text-text-muted uppercase tracking-wider">City / District</p>
                            <p className="text-text-secondary">{challenge.city}</p>
                          </div>
                        )}
                        {challenge.state && (
                          <div>
                            <p className="text-xs font-medium text-text-muted uppercase tracking-wider">State / Province</p>
                            <p className="text-text-secondary">{challenge.state}</p>
                          </div>
                        )}
                        {challenge.country && (
                          <div>
                            <p className="text-xs font-medium text-text-muted uppercase tracking-wider">Country</p>
                            <p className="text-text-secondary">{challenge.country}</p>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-text-muted">
                        <MapPin className="h-4 w-4" aria-hidden="true" />
                        <span className="font-mono">
                          {challenge.latitude?.toFixed(6)}, {challenge.longitude?.toFixed(6)}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </section>
            )}

            {/* Challenge Brief */}
            <Card className="overflow-hidden">
              <CardHeader className="pb-0">
                <h2 className="font-heading font-semibold text-2xl text-text-primary">Challenge Brief</h2>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="prose prose-invert max-w-none whitespace-pre-wrap text-text-secondary leading-relaxed">
                  {challenge.description}
                </div>
              </CardContent>
            </Card>

            {/* Teams */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-heading font-semibold text-2xl text-text-primary flex items-center gap-3">
                  <Users className="h-6 w-6 text-text-primary" aria-hidden="true" />
                  Teams ({challenge.teams.length})
                </h2>
              </div>

              {challenge.teams.length === 0 ? (
                <Card className="bg-bg-secondary">
                  <CardContent className="py-12 text-center">
                    <Users className="h-12 w-12 text-text-muted mx-auto mb-4" aria-hidden="true" />
                    <h3 className="font-heading font-semibold text-xl text-text-primary mb-2">No Teams Yet</h3>
                    <p className="text-text-secondary mb-6">{session?.role === "STUDENT" ? "Be the first to form a team and tackle this challenge!" : "Teams will appear here once students join."}</p>
                    {session?.role === "STUDENT" && challenge.status === "OPEN" && (
                      <StyledLink href={`/challenges/${challenge.id}?form=new-team`} variant="primary" className="gap-2">
                        Form a Team
                      </StyledLink>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {challenge.teams.map((team) => {
                    const full = team.members.length >= team.capacity;
                    const isMember = session && team.members.some((m) => m.user.id === session.id);
                    const hasSubmission = team.submissions.length > 0;
                    return (
                      <Card key={team.id} className="group transition-all duration-300 hover:shadow-[var(--shadow-soft)]">
                        <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <h3 className="font-heading font-semibold text-lg text-text-primary">{team.name}</h3>
                              {isMember && <Badge variant="success">Your Team</Badge>}
                              {full && <Badge variant="warning">Full</Badge>}
                              {hasSubmission && <Badge variant="info">Submitted</Badge>}
                            </div>
                            <p className="text-sm text-text-secondary mb-2">
                              Led by <span className="font-medium text-text-primary">{team.lead.name}</span> · {team.members.length}/{team.capacity} members
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {team.members.map((m) => (
                                <span key={m.user.id} className="px-3 py-1 bg-bg-muted border border-border-light rounded-full text-sm text-text-secondary">
                                  {m.user.name}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 sm:flex-shrink-0">
                            {session?.role === "STUDENT" && challenge.status === "OPEN" && !isMember && !full && (
                              <JoinTeamForm teamId={team.id} />
                            )}
                            {isMember && hasSubmission && team.submissions[0] && (
                              <Link href={`/submissions/${team.submissions[0].id}`}>
                                <Button variant="outline" size="sm">View Submission</Button>
                              </Link>
                            )}
                            {isMember && myTeam?.lead.id === session?.id && !hasSubmission && (
                              <Link href={`/challenges/${challenge.id}/submit?team=${team.id}`}>
                                <Button size="sm" variant="primary">Submit Solution</Button>
                              </Link>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Submissions */}
            {submissions.length > 0 && (
              <section>
                <h2 className="font-heading font-semibold text-2xl text-text-primary mb-6 flex items-center gap-3">
                  <FileText className="h-6 w-6 text-text-primary" aria-hidden="true" />
                  Submitted Solutions ({submissions.length})
                </h2>
                <div className="space-y-4">
                  {submissions.map((sub) => (
                    <Card key={sub.id} className="group transition-all duration-300 hover:shadow-[var(--shadow-soft)]">
                      <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-heading font-semibold text-lg text-text-primary mb-1">{sub.title}</h3>
                          <p className="text-sm text-text-secondary">{sub.team.name}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 sm:flex-shrink-0">
                          <Badge variant={sub.status === "SELECTED" ? "success" : sub.status === "REVIEWED" ? "warning" : "default"}>
                            {sub.status}
                          </Badge>
                          {sub.review && (
                            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-text-primary">
                              <Trophy className="h-4 w-4" aria-hidden="true" />
                              {sub.review.score}/10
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
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Challenge Details */}
            <Card>
              <CardHeader>
                <h2 className="font-heading font-semibold text-xl text-text-primary">Details</h2>
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-1">Posted By</p>
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-xl bg-surface-secondary border border-border-light flex items-center justify-center">
                      <Building2 className="h-6 w-6 text-text-primary" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-medium text-text-primary">{challenge.poster.orgName || challenge.poster.name}</p>
                      <p className="text-xs text-text-muted capitalize">{challenge.poster.role.toLowerCase()} partner</p>
                    </div>
                  </div>
                </div>

                <hr className="border-border-light" />

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-text-secondary flex items-center gap-2">
                      <Calendar className="h-4 w-4" aria-hidden="true" />
                      Deadline
                    </span>
                    <span className={`font-medium text-sm ${daysLeft <= 7 ? "text-error" : "text-text-primary"}`}>
                      {new Date(challenge.deadline).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-text-secondary flex items-center gap-2">
                      <Clock className="h-4 w-4" aria-hidden="true" />
                      Time Remaining
                    </span>
                    <span className={`font-medium text-sm ${daysLeft <= 7 ? "text-error" : "text-text-primary"}`}>
                      {daysLeft > 0 ? `${daysLeft} day${daysLeft !== 1 ? "s" : ""}` : "Closed"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-text-secondary flex items-center gap-2">
                      <Users className="h-4 w-4" aria-hidden="true" />
                      Teams Formed
                    </span>
                    <span className="font-medium text-sm text-text-primary">{challenge.teams.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-text-secondary flex items-center gap-2">
                      <Flag className="h-4 w-4" aria-hidden="true" />
                      SDG Target
                    </span>
                    <span className="font-medium text-sm text-text-primary">SDG {challenge.sdg}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            {!session && (
              <Card className="bg-bg-secondary">
                <CardContent className="p-6 text-center">
                  <p className="text-text-secondary mb-4">Sign in to join a team or submit a solution.</p>
                  <Link href="/login"><Button className="w-full" variant="primary">Sign In</Button></Link>
                </CardContent>
              </Card>
            )}

            {session && challenge.status === "OPEN" && !myTeam && (
              <Card>
                <CardHeader>
                  <h2 className="font-heading font-semibold text-xl text-text-primary">Form a New Team</h2>
                </CardHeader>
                <CardContent>
                  <JoinTeamForm challengeId={challenge.id} createNew />
                </CardContent>
              </Card>
            )}

            {session && challenge.status === "OPEN" && !myTeam && (
              <Card>
                <CardHeader>
                  <h2 className="font-heading font-semibold text-xl text-text-primary">Submit as Individual</h2>
                </CardHeader>
                <CardContent>
                  <p className="text-text-secondary mb-4">Submit a solution without forming a team.</p>
                  <StyledLink 
                    href={`/challenges/${challenge.id}/submit`}
                    variant="primary" 
                    className="w-full gap-2 justify-center"
                  >
                    <FileText className="h-4 w-4" />
                    Submit as Individual
                  </StyledLink>
                </CardContent>
              </Card>
            )}

            {myTeam && (
              <Card className="bg-surface-secondary border-border-medium">
                <CardContent className="p-6">
                  <p className="font-medium text-text-primary mb-1">You&apos;re on <span className="font-heading">{myTeam.name}</span></p>
                  <p className="text-sm text-text-secondary mb-5">{myTeam.members.length}/{myTeam.capacity} members</p>
                  {myTeam.submissions[0] ? (
                    <Link href={`/submissions/${myTeam.submissions[0].id}`}>
                      <Button variant="outline" className="w-full gap-2">
                        <FileText className="h-4 w-4" />
                        View Submission
                      </Button>
                    </Link>
                  ) : (
                    <Link href={`/challenges/${challenge.id}/submit?team=${myTeam.id}`}>
                      <Button variant="primary" className="w-full gap-2">
                        <FileText className="h-4 w-4" />
                        Submit Solution
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            )}

            {isPoster && (
              <Card>
                <CardContent className="p-6">
                  <p className="font-medium text-text-primary mb-2">You posted this challenge</p>
                  <Link href="/dashboard"><Button variant="outline" className="w-full">Manage in Dashboard</Button></Link>
                </CardContent>
              </Card>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}