import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in required" }, { status: 401 });

  try {
    const { 
      teamId, 
      title, 
      summary, 
      repoUrl, 
      demoUrl,
      // Location fields
      address,
      city,
      state,
      country,
      latitude,
      longitude,
    } = await req.json();
    
    if (!title || !summary) {
      return NextResponse.json({ error: "Title and summary are required" }, { status: 400 });
    }

    // If teamId is provided, verify team and check for existing submission
    if (teamId) {
      const team = await prisma.team.findUnique({
        where: { id: teamId },
        include: { challenge: true, submissions: true },
      });
      if (!team) return NextResponse.json({ error: "Team not found" }, { status: 404 });
      if (team.submissions.length > 0) {
        return NextResponse.json({ error: "This team has already submitted a solution" }, { status: 409 });
      }
    }

    const submission = await prisma.submission.create({
      data: {
        teamId: teamId || null,
        submitterId: session.id,
        title: title.trim(),
        summary,
        repoUrl: repoUrl || null,
        demoUrl: demoUrl || null,
        status: "SUBMITTED",
        submittedAt: new Date(),
        // Location fields
        address: address || null,
        city: city || null,
        state: state || null,
        country: country || null,
        latitude: latitude ?? null,
        longitude: longitude ?? null,
      },
    });

    // If team submission, update challenge status
    if (teamId) {
      const team = await prisma.team.findUnique({ where: { id: teamId } });
      if (team) {
        await prisma.challenge.update({
          where: { id: team.challengeId },
          data: { status: "IN_PROGRESS" },
        });
      }
    }

    return NextResponse.json({ ok: true, submission });
  } catch (err) {
    console.error("Create submission error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}