ALTER TABLE "interviews"
  ADD COLUMN "interviewLink" TEXT,
  ADD COLUMN "interviewLocation" TEXT;

UPDATE "interviews"
SET
  "interviewLink" = CASE WHEN "interviewMethod" IN ('online', 'video') THEN "interviewAddress" ELSE NULL END,
  "interviewLocation" = CASE WHEN "interviewMethod" IN ('onsite', 'offline') THEN "interviewAddress" ELSE NULL END;

ALTER TABLE "interviews" DROP COLUMN "interviewAddress";
