-- Tags become per-user. No code path ever wrote to "Tag" before this migration
-- (the old task UI kept tags in browser state only), so any rows here have no owner.
DELETE FROM "public"."Tag";

-- DropForeignKey
ALTER TABLE "public"."Task" DROP CONSTRAINT "Task_parentTaskId_fkey";

-- DropIndex
DROP INDEX "public"."Tag_name_key";

-- AlterTable
ALTER TABLE "public"."User" ADD COLUMN     "emailReminders" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "timezone" TEXT NOT NULL DEFAULT 'Asia/Kolkata';

-- AlterTable
ALTER TABLE "public"."Tag" ADD COLUMN     "userId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."Attachment" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "public"."Task" ADD COLUMN     "completedAt" TIMESTAMP(3),
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE UNIQUE INDEX "Tag_name_userId_key" ON "public"."Tag"("name", "userId");

-- CreateIndex
CREATE INDEX "Task_userId_done_idx" ON "public"."Task"("userId", "done");

-- CreateIndex
CREATE INDEX "Task_userId_expiresAt_idx" ON "public"."Task"("userId", "expiresAt");

-- CreateIndex
CREATE INDEX "Task_userId_completedAt_idx" ON "public"."Task"("userId", "completedAt");

-- AddForeignKey
ALTER TABLE "public"."Task" ADD CONSTRAINT "Task_parentTaskId_fkey" FOREIGN KEY ("parentTaskId") REFERENCES "public"."Task"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Backfill: tasks already completed get an approximate completion time so they show up in analytics.
UPDATE "public"."Task" SET "completedAt" = "createdAt" WHERE "done" = true AND "completedAt" IS NULL;
