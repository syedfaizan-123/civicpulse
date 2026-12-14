import { PrismaClient, ChallengeCategory } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();
const PASSWORD = "demo1234";

const day = 24 * 60 * 60 * 1000;
const future = (days: number) => new Date(Date.now() + days * day);

type SeedChallenge = {
  slug: string;
  title: string;
  summary: string;
  category: ChallengeCategory;
  sdg: number;
  poster: string;
  deadlineDays: number;
  description: string;
  status?: "OPEN" | "IN_PROGRESS" | "COMPLETED";
};

const challenges: SeedChallenge[] = [
  {
    slug: "campus-food-waste",
    title: "Reducing food waste across campus messes",
    summary: "Design a system that cuts food waste in university dining halls by forecasting demand and redistributing surplus.",
    category: "SUSTAINABILITY",
    sdg: 12,
    poster: "university@demo.com",
    deadlineDays: 28,
    description:
      "Our dining halls throw away roughly 90 kg of edible food every day. Most of it is avoidable — it comes from over-preparation and poor demand forecasting. We need a practical system that predicts how many meals to prepare, flags surplus early, and routes leftovers to students or local shelters. Constraints: no new hardware budget, must work with existing mess registers, and must be usable by kitchen staff with minimal training. A strong solution includes a pilot plan and measurable waste reduction targets.",
  },
  {
    slug: "clean-water-monitoring",
    title: "Low-cost sensor network for rural water quality",
    summary: "Build an affordable way to monitor groundwater contamination in villages and alert local health workers.",
    category: "HEALTH",
    sdg: 6,
    poster: "industry@demo.com",
    deadlineDays: 45,
    description:
      "Rural communities around our plant rely on borewells that are rarely tested. Contamination is discovered only after people fall sick. Design a low-cost monitoring approach — sensors or manual test kits — combined with a simple alerting flow for ASHA workers. Solutions should account for unreliable connectivity, local language support, and a maintenance model that does not depend on engineers visiting monthly.",
  },
  {
    slug: "accessible-navigation",
    title: "Accessible navigation for visually impaired students",
    summary: "Create an indoor navigation aid that helps visually impaired students move independently across campus.",
    category: "ACCESSIBILITY",
    sdg: 10,
    poster: "university@demo.com",
    deadlineDays: 35,
    description:
      "Our campus has 14 buildings and no reliable indoor wayfinding for blind students. Existing maps are static and inaccessible. Propose an indoor navigation solution using low-cost beacons, audio cues, or phone-based sensing. It must work without constant internet, avoid dependence on expensive hardware, and be testable with the accessibility cell. Include a safety fallback for stairs and construction zones.",
  },
  {
    slug: "crop-disease-early-warning",
    title: "Early warning system for crop disease outbreaks",
    summary: "Help small farmers detect disease outbreaks early using cheap phone photos and local weather data.",
    category: "AGRICULTURE",
    sdg: 2,
    poster: "industry@demo.com",
    deadlineDays: 60,
    description:
      "Farmers in our supply chain lose 20–30% of crops to diseases that are treatable if caught in the first week. Most have basic smartphones and patchy connectivity. Build an approach that lets farmers photograph affected leaves and receive a clear, actionable diagnosis in the local language, with outbreak clustering so nearby farmers are warned. Consider offline behaviour and false-positive risk.",
  },
  {
    slug: "digital-literacy-seniors",
    title: "Digital literacy program for senior citizens",
    summary: "Design a low-friction curriculum and support model that helps seniors use essential digital services safely.",
    category: "DIGITAL_INCLUSION",
    sdg: 4,
    poster: "university@demo.com",
    deadlineDays: 40,
    description:
      "Seniors in nearby communities struggle with UPI payments, telemedicine, and government portals, and are frequent targets of online fraud. Design a peer-led digital literacy program: curriculum, session structure, assessment, and a simple fraud-awareness component. The solution should be runnable by student volunteers with a small budget and should include a way to measure real capability gains, not just attendance.",
  },
  {
    slug: "urban-heat-mapping",
    title: "Mapping urban heat islands in our city",
    summary: "Build a low-cost method to map heat islands and recommend tree-planting and cooling priorities.",
    category: "URBAN_INFRASTRUCTURE",
    sdg: 11,
    poster: "industry@demo.com",
    deadlineDays: 50,
    description:
      "Summer temperatures in informal settlements are 4–6°C higher than nearby green neighbourhoods. The municipal body needs evidence to prioritise cooling interventions but cannot afford a full sensor network. Propose a method combining satellite data, a small number of mobile sensors, and community observations to produce a ward-level heat map with actionable recommendations.",
  },
  {
    slug: "school-dropout-risk",
    title: "Predicting school dropout risk in government schools",
    summary: "Help teachers identify students at risk of dropping out using attendance and academic signals.",
    category: "EDUCATION",
    sdg: 4,
    poster: "university@demo.com",
    deadlineDays: 30,
    description:
      "Teachers at partner government schools notice dropouts too late. Attendance, assignment completion, and household signals are recorded but never combined. Design a simple early-warning tool for teachers that flags at-risk students and suggests low-effort interventions. It must avoid stigmatising students, protect privacy, and work with data teachers already record on paper or in spreadsheets.",
  },
  {
    slug: "plastic-recycling-rewards",
    title: "Community recycling rewards for low-income neighbourhoods",
    summary: "Design a system that increases plastic recycling by making collection convenient and rewarding.",
    category: "SUSTAINABILITY",
    sdg: 11,
    poster: "industry@demo.com",
    deadlineDays: 55,
    description:
      "Recyclable plastic in low-income neighbourhoods is mostly mixed with wet waste and ends up in landfill. Waste-picker incomes are unstable. Propose a collection-and-rewards model that works for households, waste pickers, and a local recycler. Consider how rewards are funded, how sorting is verified, and how to prevent gaming. A pilot design with unit economics is expected.",
  },
  {
    slug: "mental-health-first-aid",
    title: "Peer mental health first-aid for engineering students",
    summary: "Create a stigma-free peer support model for students facing academic stress and burnout.",
    category: "HEALTH",
    sdg: 3,
    poster: "university@demo.com",
    deadlineDays: 25,
    description:
      "Counselling services exist but utilisation is low; students fear judgement and academic consequences. Design a peer mental-health first-aid program: selection and training of peer supporters, confidentiality boundaries, escalation paths to professionals, and a way to measure reach without collecting sensitive identities. Must align with the institute's existing wellness policy.",
  },
  {
    slug: "rural-telemedicine-connectivity",
    title: "Offline-first telemedicine for low-connectivity clinics",
    summary: "Help rural clinics consult specialists even when the internet drops for hours.",
    category: "DIGITAL_INCLUSION",
    sdg: 3,
    poster: "industry@demo.com",
    deadlineDays: 70,
    description:
      "Primary health centres in our district have one shared 4G connection that fails for hours. Doctors need specialist consults for complex cases. Propose an offline-first workflow: what is captured locally, how consultations are queued, how referrals are tracked, and how patient data stays private. Solutions can be a lightweight app, a process redesign, or both.",
  },
  {
    slug: "public-toilet-maintenance",
    title: "Real-time maintenance reporting for public toilets",
    summary: "Give citizens a simple way to report broken facilities and help municipalities fix them faster.",
    category: "URBAN_INFRASTRUCTURE",
    sdg: 6,
    poster: "university@demo.com",
    deadlineDays: 42,
    description:
      "Public toilets in the city are maintained on a fixed schedule, not on actual need. Broken taps and unclean facilities go unreported for days. Design a lightweight reporting and dispatch system usable by citizens with low digital literacy and by sanitation staff. Include verification to prevent spam, and a simple accountability view for the municipal ward office.",
  },
  {
    slug: "assistive-reading-tool",
    title: "Assistive reading tool for dyslexic learners",
    summary: "Build a reading aid that adapts text presentation for students with dyslexia.",
    category: "ACCESSIBILITY",
    sdg: 4,
    poster: "industry@demo.com",
    deadlineDays: 38,
    description:
      "Students with dyslexia in partner schools fall behind because textbooks are not accessible. Propose a reading aid — browser extension, mobile app, or printable workflow — that adapts fonts, spacing, and line focus, and supports read-aloud. It must work on low-end Android devices and be usable by teachers with no training. Include an evaluation plan with real learners.",
  },
];

async function main() {
  console.log("Seeding CivicPulse...");
  const passwordHash = await hash(PASSWORD, 10);

  const users = [
    { email: "student@demo.com", name: "Aarav Student", role: "STUDENT" as const, orgName: null },
    { email: "university@demo.com", name: "Dr. Meera Rao", role: "UNIVERSITY" as const, orgName: "Demo University" },
    { email: "industry@demo.com", name: "Rohan Mehta", role: "INDUSTRY" as const, orgName: "Demo Corp" },
    { email: "priya@demo.com", name: "Priya Sharma", role: "STUDENT" as const, orgName: null },
    { email: "arjun@demo.com", name: "Arjun Nair", role: "STUDENT" as const, orgName: null },
    { email: "sneha@demo.com", name: "Sneha Kulkarni", role: "STUDENT" as const, orgName: null },
    { email: "vikram@demo.com", name: "Vikram Singh", role: "STUDENT" as const, orgName: null },
    { email: "ananya@demo.com", name: "Ananya Iyer", role: "STUDENT" as const, orgName: null },
    { email: "kabir@demo.com", name: "Kabir Khan", role: "STUDENT" as const, orgName: null },
    { email: "isha@demo.com", name: "Isha Patel", role: "STUDENT" as const, orgName: null },
    { email: "university2@demo.com", name: "Prof. Suresh Babu", role: "UNIVERSITY" as const, orgName: "State Institute of Technology" },
    { email: "industry2@demo.com", name: "Neha Verma", role: "INDUSTRY" as const, orgName: "GreenGrid Energy" },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { ...u, passwordHash },
    });
  }

  const usersByEmail = new Map(
    (await prisma.user.findMany()).map((u) => [u.email, u])
  );

  for (const c of challenges) {
    const poster = usersByEmail.get(c.poster);
    if (!poster) throw new Error(`Missing poster ${c.poster}`);
    await prisma.challenge.upsert({
      where: { slug: c.slug },
      update: {},
      create: {
        slug: c.slug,
        title: c.title,
        summary: c.summary,
        description: c.description,
        category: c.category,
        sdg: c.sdg,
        status: c.status ?? "OPEN",
        deadline: future(c.deadlineDays),
        posterId: poster.id,
      },
    });
  }

  const challengeBySlug = new Map(
    (await prisma.challenge.findMany()).map((c) => [c.slug, c])
  );

  // Teams: [challengeSlug, teamName, leadEmail, memberEmails]
  const teams: [string, string, string, string[]][] = [
    ["campus-food-waste", "Team Annapurna", "priya@demo.com", ["student@demo.com", "arjun@demo.com"]],
    ["campus-food-waste", "Zero Waste Collective", "sneha@demo.com", ["vikram@demo.com"]],
    ["accessible-navigation", "PathFinders", "student@demo.com", ["ananya@demo.com"]],
    ["crop-disease-early-warning", "AgriSense", "arjun@demo.com", ["kabir@demo.com", "isha@demo.com"]],
    ["digital-literacy-seniors", "SilverBridge", "sneha@demo.com", ["priya@demo.com"]],
    ["urban-heat-mapping", "CoolCity", "vikram@demo.com", ["ananya@demo.com"]],
    ["school-dropout-risk", "EarlySignal", "kabir@demo.com", ["isha@demo.com"]],
    ["plastic-recycling-rewards", "CircularCircle", "ananya@demo.com", ["student@demo.com", "sneha@demo.com"]],
  ];

  for (const [slug, name, leadEmail, memberEmails] of teams) {
    const challenge = challengeBySlug.get(slug);
    const lead = usersByEmail.get(leadEmail);
    if (!challenge || !lead) continue;

    const existing = await prisma.team.findFirst({ where: { challengeId: challenge.id, name } });
    if (existing) continue;

    const memberIds = new Set([lead.id]);
    for (const email of memberEmails) {
      const u = usersByEmail.get(email);
      if (u) memberIds.add(u.id);
    }

    await prisma.team.create({
      data: {
        name,
        challengeId: challenge.id,
        leadId: lead.id,
        members: {
          create: [...memberIds].map((userId) => ({
            userId,
            role: userId === lead.id ? ("LEAD" as const) : ("MEMBER" as const),
          })),
        },
      },
    });
  }

  // Submissions: [challengeSlug, teamName, title, summary, repo, demo, status, score?, decision?]
  const submissions: [string, string, string, string, string, string, "SUBMITTED" | "REVIEWED" | "SELECTED", number?, string?][] = [
    [
      "campus-food-waste",
      "Team Annapurna",
      "MessMate — demand forecasting for dining halls",
      "A lightweight web app that takes past meal counts and the academic calendar to forecast demand for each mess, then flags surplus 2 hours before closing. Surplus is offered to students at a discount through a simple QR flow. Pilot at two messes reduced waste by 22% over four weeks.",
      "https://github.com/teamannapurna/messmate",
      "https://messmate-demo.vercel.app",
      "SELECTED",
      9,
      "SELECTED",
    ],
    [
      "accessible-navigation",
      "PathFinders",
      "Saarthi — offline indoor wayfinding",
      "A phone-first navigation aid using BLE beacons at 40 key junctions and spoken turn-by-turn cues. Works fully offline after the first sync and includes a stair/construction warning layer.",
      "https://github.com/pathfinders/saarthi",
      "https://saarthi-demo.vercel.app",
      "REVIEWED",
      7,
      "NEEDS_WORK",
    ],
    [
      "crop-disease-early-warning",
      "AgriSense",
      "LeafLens — offline crop diagnosis",
      "An on-device image classifier for three common diseases, with an outbreak heatmap built from anonymised village-level reports. Farmers get a local-language diagnosis and treatment steps without needing connectivity.",
      "https://github.com/agrisense/leaflens",
      "https://leaflens-demo.vercel.app",
      "SUBMITTED",
    ],
    [
      "digital-literacy-seniors",
      "SilverBridge",
      "SilverSteps — peer-led digital literacy kit",
      "A six-session curriculum with printable guides, a volunteer playbook, and a before/after capability assessment. Includes a fraud-awareness module built around real scam messages.",
      "https://github.com/silverbridge/silversteps",
      "",
      "SUBMITTED",
    ],
    [
      "school-dropout-risk",
      "EarlySignal",
      "EarlySignal — teacher-facing risk flags",
      "A spreadsheet-first tool that combines attendance, assignment completion, and two household indicators into a weekly risk list for teachers. Deliberately excludes caste and income to reduce bias, and suggests three low-effort interventions per flag.",
      "https://github.com/earlysignal/earlysignal",
      "",
      "REVIEWED",
      8,
      "NEEDS_WORK",
    ],
  ];

  for (const [slug, teamName, title, summary, repoUrl, demoUrl, status, score, decision] of submissions) {
    const challenge = challengeBySlug.get(slug);
    if (!challenge) continue;
    const team = await prisma.team.findFirst({ where: { challengeId: challenge.id, name: teamName } });
    if (!team) continue;

    const existing = await prisma.submission.findFirst({ where: { teamId: team.id } });
    if (existing) continue;

    const submission = await prisma.submission.create({
      data: {
        teamId: team.id,
        submitterId: team.leadId,
        title,
        summary,
        repoUrl: repoUrl || null,
        demoUrl: demoUrl || null,
        status,
        submittedAt: new Date(),
      },
    });

    if (score && decision) {
      await prisma.review.create({
        data: {
          submissionId: submission.id,
          reviewerId: challenge.posterId,
          score,
          feedback:
            decision === "SELECTED"
              ? "Strong, deployable solution with measurable pilot results. The team addressed the real constraint — kitchen staff adoption — and the unit economics hold. Recommend a full rollout."
              : "Good foundation and a clear understanding of the problem. The pilot is too small to prove impact, and the maintenance model is underspecified. Strengthen the evaluation and resubmit.",
          decision,
        },
      });
    }
  }

  // Mark seeded challenges that have selected submissions as completed.
  const completed = await prisma.challenge.findMany({
    where: { teams: { some: { submissions: { some: { status: "SELECTED" } } } } },
    select: { id: true },
  });
  if (completed.length) {
    await prisma.challenge.updateMany({
      where: { id: { in: completed.map((c) => c.id) } },
      data: { status: "COMPLETED" },
    });
  }

  const counts = {
    users: await prisma.user.count(),
    challenges: await prisma.challenge.count(),
    teams: await prisma.team.count(),
    submissions: await prisma.submission.count(),
    reviews: await prisma.review.count(),
  };
  console.log("Seed complete:", counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());