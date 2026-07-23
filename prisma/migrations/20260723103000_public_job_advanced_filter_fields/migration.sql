ALTER TABLE "jobs"
ADD COLUMN "disabilityType" TEXT,
ADD COLUMN "disabilityLevel" TEXT;

ALTER TABLE "company_onboarding_audit_tasks"
ADD COLUMN "companySize" TEXT;
