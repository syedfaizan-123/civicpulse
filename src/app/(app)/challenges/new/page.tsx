import { requireRole } from "@/lib/session";
import NewChallengeForm from "./NewChallengeForm";

export const dynamic = "force-dynamic";

export default async function NewChallengePage() {
  await requireRole("UNIVERSITY", "INDUSTRY");
  return <NewChallengeForm />;
}
