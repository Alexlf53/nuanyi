CREATE TABLE "miniapp_job_expectations" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "cities" TEXT[] NOT NULL,
  "salaryExpectation" TEXT,
  "industries" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "isCurrent" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "miniapp_job_expectations_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "miniapp_job_expectations_userId_updatedAt_idx"
  ON "miniapp_job_expectations"("userId", "updatedAt" DESC);
CREATE INDEX "miniapp_job_expectations_userId_isCurrent_idx"
  ON "miniapp_job_expectations"("userId", "isCurrent");
