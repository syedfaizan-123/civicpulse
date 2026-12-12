import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  if (session.role !== "STUDENT") {
    return NextResponse.json({ error: "Only students can create teams" }, { status: 403 });
  }

  try {
    const { name, challengeId } = await req.json();
    if (!name || !challengeId) {
      return NextResponse.json({ error: "Team name and challenge are required" }, { status: 400 });
    }

    const challenge = await prisma.challenge.findUnique({ where: { id: challengeId } });
    if (!challenge || challenge.status !== "OPEN") {
      return NextResponse.json({ error: "Challenge is not open" }, { status: 400 });
    }

    const myMembership = await prisma.teamMember.findFirst({
      where: { userId: session.id, team: { challengeId } },
    });
    if (myMembership) {
      return NextResponse.json({ error: "You're already on a team for this challenge" }, { status: 409 });
    }

    const team = await prisma.team.create({
      data: {
        name: name.trim(),
        challengeId,
        leadId: session.id,
        members: { create: { userId: session.id, role: "LEAD" } },
      },
    });

    return NextResponse.json({ ok: true, team });
  } catch (err) {
    console.error("Create team error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}