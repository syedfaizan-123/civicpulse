# CivicPulse

CivicPulse is a crowdsourcing platform where universities and industry publish real societal
challenges, and student teams form teams, submit solutions, and get scored feedback from the poster.

Built with **Next.js 16**, **PostgreSQL**, **Prisma**, and **Tailwind CSS**.

## Demo accounts

All demo accounts use the password `demo1234`.

| Role       | Email                 |
| ---------- | --------------------- |
| Student    | `student@demo.com`    |
| University | `university@demo.com` |
| Industry   | `industry@demo.com`   |

## Features

- Role-aware accounts: **Student**, **University**, **Industry**
- Challenge board with search, category (UN SDG) and status filters
- Teams of up to 4 students; join an open team or create a new one
- Solution submissions with repo and live-demo links (no file uploads)
- Poster review workflow: score 1–10, written feedback, and select / needs-work decision
- Student and organization dashboards
- Public impact page with live platform stats
- Cookie session auth with HMAC signing + bcrypt password hashing

## Local development

```bash
npm install

# 1. Start the embedded PostgreSQL (port 55433). Keep this terminal open.
npm run db

# 2. In a second terminal, create the schema and load demo data.
npm run db:setup

# 3. Run the app.
npm run dev
```

Open http://localhost:3000.

Environment variables live in `.env`:

```
DATABASE_URL="postgresql://postgres:postgres@localhost:55433/civicpulse"
DIRECT_URL="postgresql://postgres:postgres@localhost:55433/civicpulse"
SESSION_SECRET="a-long-random-string"
```

## Deploy to Vercel + Neon

1. Create a Neon project and copy **both** connection strings:
   - `DATABASE_URL`: the pooled connection (`...-pooler...`, add `?sslmode=require`)
   - `DIRECT_URL`: the direct connection (used for migrations)
2. Push this repo to GitHub and import it in Vercel.
3. Add the environment variables `DATABASE_URL`, `DIRECT_URL`, and `SESSION_SECRET` in Vercel
   (Production and Preview).
4. Deploy. The `vercel-build` script runs `prisma generate`, `prisma migrate deploy`, and
   `next build`.
5. Seed production once from your machine:

   ```bash
   $env:DATABASE_URL="<neon-pooled-url>"
   $env:DIRECT_URL="<neon-direct-url>"
   npm run db:seed
   ```

## Project structure

```
prisma/
  schema.prisma      # User, Challenge, Team, TeamMember, Submission, Review
  seed.ts            # Demo users, 12 challenges, teams, submissions, reviews
scripts/db.mjs       # Embedded local PostgreSQL
src/
  app/(app)/         # Authenticated + public app pages
  app/(auth)/        # Login and signup
  app/api/           # Auth, challenges, teams, submissions, reviews
  components/        # UI primitives and layout
  lib/               # prisma client, session, auth helpers
```
