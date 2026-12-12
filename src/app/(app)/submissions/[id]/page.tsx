import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ArrowLeft, ExternalLink, Code2, Trophy } from "lucide-react";
import ReviewForm from "./ReviewForm";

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
    },
  });

  if (!submission) notFound();

  const isPoster = session?.id === submission.team.challenge.poster.id;
  const canReview = isPoster && submission.status === "SUBMITTED";

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10">
      <Link
        href={`/challenges/${submission.team.challenge.id}`}
        className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to challenge
      </Link>

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <Badge variant={submission.status === "SELECTED" ? "success" : submission.status === "REVIEWED" ? "warning" : "default"}>
          {submission.status}
        </Badge>
        <span className="text-sm text-slate-500">by {submission.team.name}</span>
      </div>
      <h1 className="text-3xl font-bold text-slate-900 mb-2">{submission.title}</h1>
      <p className="text-slate-500 mb-8">{submission.team.challenge.title}</p>

      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        {submission.repoUrl && (
          <a href={submission.repoUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-4 rounded-lg border border-slate-200 bg-white hover:border-slate-300">
            <Code2 className="h-5 w-5 text-slate-700" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-900">Repository</p>
              <p className="text-xs text-slate-500 truncate">{submission.repoUrl}</p>
            </div>
            <ExternalLink className="h-4 w-4 text-slate-400 ml-auto shrink-0" aria-hidden="true" />
          </a>
        )}
        {submission.demoUrl && (
          <a href={submission.demoUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-4 rounded-lg border border-slate-200 bg-white hover:border-slate-300">
            <Trophy className="h-5 w-5 text-amber-600" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-900">Live Demo</p>
              <p className="text-xs text-slate-500 truncate">{submission.demoUrl}</p>
            </div>
            <ExternalLink className="h-4 w-4 text-slate-400 ml-auto shrink-0" aria-hidden="true" />
          </a>
        )}
      </div>

      <Card className="mb-8">
        <CardHeader><h2 className="font-semibold text-slate-900">Summary</h2></CardHeader>
        <CardContent>
          <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">{submission.summary}</p>
        </CardContent>
      </Card>

      <Card className="mb-8">
        <CardHeader><h2 className="font-semibold text-slate-900">Team</h2></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {submission.team.members.map((m) => (
              <span key={m.id} className="px-3 py-1 bg-slate-100 rounded-full text-sm text-slate-700">{m.user.name}</span>
            ))}
          </div>
        </CardContent>
      </Card>

      {submission.review && (
        <Card className="border-amber-200 bg-amber-50/40">
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Review</h2>
              <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                <Trophy className="h-4 w-4" aria-hidden="true" /> {submission.review.score}/10
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-slate-700 whitespace-pre-wrap">{submission.review.feedback}</p>
            <p className="text-xs text-slate-500 mt-4">
              Reviewed by {submission.review.reviewer.name} · Decision: {submission.review.decision.replace("_", " ")}
            </p>
          </CardContent>
        </Card>
      )}

      {canReview && (
        <Card className="mt-8">
          <CardHeader><h2 className="font-semibold text-slate-900">Review this submission</h2></CardHeader>
          <CardContent>
            <ReviewForm submissionId={submission.id} />
          </CardContent>
        </Card>
      )}

      {!isPoster && !submission.review && (
        <p className="text-sm text-slate-500 mt-8">Awaiting review by {submission.team.challenge.poster.orgName || submission.team.challenge.poster.name}.</p>
      )}
    </div>
  );
}