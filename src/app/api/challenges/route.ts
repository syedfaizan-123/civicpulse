import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { generateSlug } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  if (session.role === "STUDENT") {
    return NextResponse.json({ error: "Only universities and industry can post challenges" }, { status: 403 });
  }

  try {
    const { 
      title, 
      summary, 
      description, 
      category, 
      sdg, 
      deadline,
      // Location fields
      address,
      city,
      state,
      country,
      latitude,
      longitude,
    } = await req.json();

    if (!title || !summary || !description || !category || !sdg || !deadline) {
      return NextResponse.json({ error: "All required fields are required" }, { status: 400 });
    }
    if (title.trim().length < 8) {
      return NextResponse.json({ error: "Title must be at least 8 characters" }, { status: 400 });
    }

    const challenge = await prisma.challenge.create({
      data: {
        title: title.trim(),
        slug: generateSlug(title),
        summary,
        description,
        category,
        sdg: Number(sdg),
        deadline: new Date(deadline),
        posterId: session.id,
        // Location fields
        address: address || null,
        city: city || null,
        state: state || null,
        country: country || null,
        latitude: latitude ?? null,
        longitude: longitude ?? null,
      },
    });

    return NextResponse.json({ ok: true, challenge });
  } catch (err) {
    console.error("Create challenge error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}