import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ArrowLeft, ExternalLink, Code2, Trophy, MapPin, Image } from "lucide-react";
import ReviewForm from "./ReviewForm";
import ImageGallery from "@/components/ui/ImageGallery";

export const dynamic = "force-dynamic";

export default async function SubmissionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();

  const submission = await prisma.submission.findUnique({
    where: { id },
    include: {
      team: {
        include: {
          members: { include: { user: { select: { name: true } } } },
          challenge: {
            include: { poster: { select: { id: true, name: true, orgName: true } } },
          },
        },
      },
      review: { include: { reviewer: { select: { name: true } } } },
      attachments: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!submission) notFound();

  const isPoster = session?.id === submission.team?.challenge.poster.id;
  const canReview = isPoster && submission.status === "SUBMITTED";

  const hasLocation = submission.latitude != null && submission.longitude != null;

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10">
      <Link
        href={`/challenges/${submission.team?.challenge.id}`}
        className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to challenge
      </Link>

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <Badge variant={submission.status === "SELECTED" ? "success" : submission.status === "REVIEWED" ? "warning" : "default"}>
          {submission.status}
        </Badge>
        <span className="text-sm text-text-muted">by {submission.team?.name || 'Individual'}</span>
      </div>
      <h1 className="font-heading font-semibold text-3xl text-text-primary mb-2">{submission.title}</h1>
      <p className="text-text-muted mb-8">{submission.team?.challenge.title || 'Challenge'}</p>

      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        {submission.repoUrl && (
          <a href={submission.repoUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-4 rounded-lg border border-border-light bg-surface-primary hover:border-border-medium transition-colors">
            <Code2 className="h-5 w-5 text-text-primary" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-text-primary">Repository</p>
              <p className="text-xs text-text-muted truncate">{submission.repoUrl}</p>
            </div>
            <ExternalLink className="h-4 w-4 text-text-muted ml-auto shrink-0" aria-hidden="true" />
          </a>
        )}
        {submission.demoUrl && (
          <a href={submission.demoUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-4 rounded-lg border border-border-light bg-surface-primary hover:border-border-medium transition-colors">
            <Trophy className="h-5 w-5 text-amber-600" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-text-primary">Live Demo</p>
              <p className="text-xs text-text-muted truncate">{submission.demoUrl}</p>
            </div>
            <ExternalLink className="h-4 w-4 text-text-muted ml-auto shrink-0" aria-hidden="true" />
          </a>
        )}
      </div>

      {/* Solution Evidence Section */}
      {(submission.attachments.length > 0 || (submission.latitude != null && submission.longitude != null)) && (
        <section className="space-y-8 mb-8">
          <h2 className="font-heading font-semibold text-2xl text-text-primary flex items-center gap-3">
            <Image className="h-6 w-6 text-text-primary" aria-hidden="true" />
            Solution Evidence
          </h2>

          {/* Solution Images */}
          {submission.attachments.length > 0 && (
            <ImageGallery
              images={submission.attachments.map((a) => ({
                id: a.id,
                key: a.storageKey,
                filename: a.filename || "image",
                url: `/api/storage/${a.storageKey}`,
                mimeType: a.mimeType,
                size: a.fileSize,
              }))}
              title="Solution Images"
              emptyMessage="No solution images uploaded"
            />
          )}

          {/* Implementation Location */}
          {(submission.latitude != null && submission.longitude != null) && (
            <Card>
              <CardHeader>
                <h3 className="font-heading font-semibold text-xl text-text-primary flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-text-primary" aria-hidden="true" />
                  Implementation Location
                </h3>
              </CardHeader>
              <CardContent className="space-y-3">
                {submission.address && (
                  <div>
                    <p className="text-xs font-medium text-text-muted uppercase tracking-wider">Street Address</p>
                    <p className="text-text-secondary">{submission.address}</p>
                  </div>
                )}
                <div className="grid sm:grid-cols-3 gap-4">
                  {submission.city && (
                    <div>
                      <p className="text-xs font-medium text-text-muted uppercase tracking-wider">City / District</p>
                      <p className="text-text-secondary">{submission.city}</p>
                    </div>
                  )}
                  {submission.state && (
                    <div>
                      <p className="text-xs font-medium text-text-muted uppercase tracking-wider">State / Province</p>
                      <p className="text-text-secondary">{submission.state}</p>
                    </div>
                  )}
                  {submission.country && (
                    <div>
                      <p className="text-xs font-medium text-text-muted uppercase tracking-wider">Country</p>
                      <p className="text-text-secondary">{submission.country}</p>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm text-text-muted">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  <span className="font-mono">
                    {submission.latitude?.toFixed(6)}, {submission.longitude?.toFixed(6)}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}
        </section>
      )}

      <Card className="mb-8">
        <CardHeader><h2 className="font-semibold text-text-primary">Summary</h2></CardHeader>
        <CardContent>
          <p className="text-text-secondary whitespace-pre-wrap leading-relaxed">{submission.summary}</p>
        </CardContent>
      </Card>

      <Card className="mb-8">
        <CardHeader><h2 className="font-semibold text-text-primary">Team</h2></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {submission.team?.members.map((m) => (
              <span key={m.id} className="px-3 py-1 bg-bg-muted border border-border-light rounded-full text-sm text-text-secondary">{m.user.name}</span>
            )) || []}
          </div>
        </CardContent>
      </Card>

      {submission.review && (
        <Card className="border-amber-200 bg-amber-50/40">
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-text-primary">Review</h2>
              <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                <Trophy className="h-4 w-4" aria-hidden="true" /> {submission.review.score}/10
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-text-secondary whitespace-pre-wrap">{submission.review.feedback}</p>
            <p className="text-xs text-text-muted mt-4">
              Reviewed by {submission.review.reviewer.name} · Decision: {submission.review.decision.replace("_", " ")}
            </p>
          </CardContent>
        </Card>
      )}

      {canReview && (
        <Card className="mt-8">
          <CardHeader><h2 className="font-semibold text-text-primary">Review this submission</h2></CardHeader>
          <CardContent>
            <ReviewForm submissionId={submission.id} />
          </CardContent>
        </Card>
      )}

      {!isPoster && !submission.review && (
        <p className="text-sm text-text-muted mt-8">Awaiting review by {submission.team?.challenge.poster.orgName || submission.team?.challenge.poster.name || 'the challenge poster'}.</p>
      )}
    </div>
  );
}