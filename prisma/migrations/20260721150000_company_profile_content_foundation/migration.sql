CREATE TABLE "company_profile_contents" (
  "companyId" TEXT NOT NULL,
  "workSchedule" JSONB,
  "benefitCodes" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "introduction" JSONB,
  "talentDevelopment" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "company_profile_contents_pkey" PRIMARY KEY ("companyId")
);
