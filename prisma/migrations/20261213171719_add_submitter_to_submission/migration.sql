/*
  Warnings:

  - Added the required column `submitterId` to the `Submission` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Submission" DROP CONSTRAINT "Submission_teamId_fkey";

-- AlterTable
ALTER TABLE "Submission" ADD COLUMN "submitterId" TEXT;

-- Update existing submissions to set submitterId to the team lead
UPDATE "Submission" 
SET "submitterId" = "Team"."leadId"
FROM "Team"
WHERE "Submission"."teamId" = "Team"."id";

-- Now make the column NOT NULL
ALTER TABLE "Submission" ALTER COLUMN "submitterId" SET NOT NULL;
ALTER TABLE "Submission" ALTER COLUMN "teamId" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "Submission_submitterId_idx" ON "Submission"("submitterId");

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_submitterId_fkey" FOREIGN KEY ("submitterId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;