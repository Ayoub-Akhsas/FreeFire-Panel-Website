-- Backfill any missing usernames (must be unique before NOT NULL)
UPDATE "User" SET "username" = 'user_' || "id" WHERE "username" IS NULL;

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "username" SET NOT NULL;
