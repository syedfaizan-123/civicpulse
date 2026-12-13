import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in required" }, { status: 401 });

  try {
    const { submissionId, score, feedback, decision } = await req.json();
    const scoreNum = Number(score);

    if (!submissionId || !feedback || !decision) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }
    if (!Number.isInteger(scoreNum) || scoreNum < 1 || scoreNum > 10) {
      return NextResponse.json({ error: "Score must be 1-10" }, { status: 400 });
    }
    if (!["SELECTED", "NEEDS_WORK"].includes(decision)) {
      return NextResponse.json({ error: "Invalid decision" }, { status: 400 });
    }

    const submission = await prisma.submission.findUnique({
      where: { id: submissionId },
      include: { team: { include: { challenge: true } } },
    });
    if (!submission) return NextResponse.json({ error: "Submission not found" }, { status: 404 });
    
    // Get challenge poster ID (either from team or directly from challenge if no team)
    let challengeId = submission.team?.challengeId;
    if (!challengeId) {
      const challengeWithSubmission = await prisma.challenge.findFirst({
        where: { teams: { some: { submissions: { some: { id: submissionId } } } } },
      });
      challengeId = challengeWithSubmission?.id;
    }
    const challenge = await prisma.challenge.findUnique({
      where: { id: challengeId },
      select: { posterId: true },
    });
    if (!challenge || challenge.posterId !== session.id) {
      return NextResponse.json({ error: "Only the challenge poster can review" }, { status: 403 });
    }

    const review = await prisma.review.upsert({
      where: { submissionId },
      create: { submissionId, reviewerId: session.id, score: scoreNum, feedback, decision },
      update: { score: scoreNum, feedback, decision },
    });

    await prisma.submission.update({
      where: { id: submissionId },
      data: { status: decision === "SELECTED" ? "SELECTED" : "REVIEWED" },
    });

    if (decision === "SELECTED") {
      await prisma.challenge.update({
        where: { id: submission.team?.challengeId },
        data: { status: "COMPLETED" },
      });
    }

    return NextResponse.json({ ok: true, review });
  } catch (err) {
    console.error("Create review error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}