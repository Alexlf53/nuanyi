ALTER TABLE "company_onboarding_audit_tasks"
  ADD COLUMN "companyBenefits" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN "companyIntroduction" TEXT,
  ADD COLUMN "mainBusiness" TEXT,
  ADD COLUMN "talentDevelopment" TEXT;
