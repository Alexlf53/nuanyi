ALTER TABLE "interviews"
  ADD COLUMN "interviewLink" TEXT,
  ADD COLUMN "interviewLocation" TEXT;

ALTER TABLE "interviews" DROP COLUMN "interviewAddress";
