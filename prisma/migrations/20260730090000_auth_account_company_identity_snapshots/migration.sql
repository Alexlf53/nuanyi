ALTER TABLE "auth_accounts"
  ADD COLUMN IF NOT EXISTS "registeredCompanyName" TEXT,
  ADD COLUMN IF NOT EXISTS "certifiedCompanyName" TEXT;

UPDATE "auth_accounts" AS account
SET
  "registeredCompanyName" = COALESCE(
    account."registeredCompanyName",
    (
      SELECT lead."companyName"
      FROM "marketing_contact_leads" AS lead
      WHERE lead.identity = 'enterprise' AND lead.phone = account.phone
      ORDER BY lead."createdAt" DESC
      LIMIT 1
    ),
    (
      SELECT onboarding."companyName"
      FROM "company_onboarding_audit_tasks" AS onboarding
      WHERE onboarding."companyId" = account."companyId"
    )
  ),
  "certifiedCompanyName" = COALESCE(
    account."certifiedCompanyName",
    (
      SELECT onboarding."companyName"
      FROM "company_onboarding_audit_tasks" AS onboarding
      WHERE onboarding."companyId" = account."companyId"
    )
  )
WHERE account.surface = 'enterprise';
