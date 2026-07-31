ALTER TABLE "interviews"
  ADD COLUMN "interviewLink" TEXT,
  ADD COLUMN "interviewLocation" TEXT;

UPDATE "interviews"
SET "interviewMethod" = CASE "interviewMethod"
  WHEN 'video' THEN 'online'
  WHEN 'offline' THEN 'onsite'
  ELSE "interviewMethod"
END;

UPDATE "interviews"
SET
  "interviewLink" = CASE WHEN "interviewMethod" = 'online' THEN "interviewAddress" ELSE NULL END,
  "interviewLocation" = CASE WHEN "interviewMethod" = 'onsite' THEN "interviewAddress" ELSE NULL END;

ALTER TABLE "interviews" DROP COLUMN "interviewAddress";
