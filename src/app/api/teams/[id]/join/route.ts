import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  if (session.role !== "STUDENT") {
    return NextResponse.json({ error: "Only students can join teams" }, { status: 403 });
  }

  const { id } = await params;
  try {
    const team = await prisma.team.findUnique({
      where: { id },
      include: { challenge: true, members: true },
    });
    if (!team) return NextResponse.json({ error: "Team not found" }, { status: 404 });
    if (team.challenge.status !== "OPEN") {
      return NextResponse.json({ error: "Challenge is not open" }, { status: 400 });
    }
    if (team.members.length >= team.capacity) {
      return NextResponse.json({ error: "Team is full" }, { status: 409 });
    }
    if (team.members.some((m) => m.userId === session.id)) {
      return NextResponse.json({ error: "Already a member" }, { status: 409 });
    }

    const myMembership = await prisma.teamMember.findFirst({
      where: { userId: session.id, team: { challengeId: team.challengeId } },
    });
    if (myMembership) {
      return NextResponse.json({ error: "You're already on a team for this challenge" }, { status: 409 });
    }

    await prisma.teamMember.create({ data: { teamId: team.id, userId: session.id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Join team error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}