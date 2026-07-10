CREATE TABLE "company_onboarding_audit_tasks" (
  "id" TEXT NOT NULL,
  "auditType" TEXT NOT NULL,
  "companyId" TEXT NOT NULL,
  "adminMobile" TEXT NOT NULL,
  "companyName" TEXT NOT NULL,
  "companyShortName" TEXT NOT NULL,
  "unifiedSocialCreditCode" TEXT NOT NULL,
  "legalPersonName" TEXT NOT NULL,
  "companyNature" TEXT NOT NULL,
  "industry" TEXT NOT NULL,
  "registeredAddress" TEXT NOT NULL,
  "accessibilityTags" TEXT[] NOT NULL,
  "recruitmentContactName" TEXT NOT NULL,
  "recruitmentContactMobile" TEXT NOT NULL,
  "landlinePhone" TEXT,
  "wechatId" TEXT,
  "contactEmail" TEXT,
  "logoFileId" TEXT,
  "businessLicenseFileId" TEXT,
  "authStatus" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "rejectReason" TEXT,
  "submittedAt" TIMESTAMP(3) NOT NULL,
  "reviewedAt" TIMESTAMP(3),
  "latestUpdatedAt" TIMESTAMP(3) NOT NULL,
  "uniqueKey" TEXT NOT NULL,
  "reviewerId" TEXT,
  CONSTRAINT "company_onboarding_audit_tasks_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "company_onboarding_audit_histories" (
  "id" TEXT NOT NULL,
  "auditTaskId" TEXT NOT NULL,
  "uniqueKey" TEXT NOT NULL,
  "operation" TEXT NOT NULL,
  "fromStatus" TEXT,
  "toStatus" TEXT NOT NULL,
  "operatorId" TEXT,
  "reason" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "company_onboarding_audit_histories_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "company_onboarding_operation_logs" (
  "id" TEXT NOT NULL,
  "auditTaskId" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "operatorId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "company_onboarding_operation_logs_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "company_onboarding_audit_tasks_companyId_latestUpdatedAt_idx" ON "company_onboarding_audit_tasks"("companyId", "latestUpdatedAt" DESC);
CREATE INDEX "company_onboarding_audit_tasks_uniqueKey_latestUpdatedAt_idx" ON "company_onboarding_audit_tasks"("uniqueKey", "latestUpdatedAt" DESC);
CREATE INDEX "company_onboarding_audit_tasks_status_latestUpdatedAt_idx" ON "company_onboarding_audit_tasks"("status", "latestUpdatedAt" DESC);
CREATE INDEX "company_onboarding_audit_histories_auditTaskId_createdAt_idx" ON "company_onboarding_audit_histories"("auditTaskId", "createdAt");
CREATE INDEX "company_onboarding_audit_histories_uniqueKey_createdAt_idx" ON "company_onboarding_audit_histories"("uniqueKey", "createdAt");
CREATE INDEX "company_onboarding_operation_logs_auditTaskId_createdAt_idx" ON "company_onboarding_operation_logs"("auditTaskId", "createdAt");
