BEGIN;
CREATE UNIQUE INDEX "Title_type_tmdbId_key" ON "Title"("type", "tmdbId");
DROP INDEX "Title_tmdbId_key";
-- Clearing a list membership must preserve season ratings on the same row.
ALTER TABLE "UserTitle" ALTER COLUMN "status" DROP NOT NULL;
COMMIT;
