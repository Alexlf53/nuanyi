CREATE TABLE "company_member_profiles" (
  "companyId" TEXT NOT NULL,
  "tierCode" TEXT NOT NULL,
  "tierUpdatedAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "company_member_profiles_pkey" PRIMARY KEY ("companyId")
);

CREATE TABLE "company_member_tier_change_logs" (
  "id" TEXT NOT NULL,
  "companyId" TEXT NOT NULL,
  "operatorAccountId" TEXT NOT NULL,
  "operatorName" TEXT NOT NULL,
  "fromTierCode" TEXT NOT NULL,
  "toTierCode" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "company_member_tier_change_logs_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "disabled_member_profiles" (
  "userId" TEXT NOT NULL,
  "tierCode" TEXT NOT NULL,
  "tierUpdatedAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "disabled_member_profiles_pkey" PRIMARY KEY ("userId")
);

CREATE TABLE "disabled_member_tier_change_logs" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "operatorAccountId" TEXT NOT NULL,
  "operatorName" TEXT NOT NULL,
  "fromTierCode" TEXT NOT NULL,
  "toTierCode" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "disabled_member_tier_change_logs_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "company_member_profiles_tierCode_tierUpdatedAt_idx" ON "company_member_profiles"("tierCode", "tierUpdatedAt" DESC);
CREATE INDEX "company_member_tier_change_logs_companyId_createdAt_idx" ON "company_member_tier_change_logs"("companyId", "createdAt" DESC);
CREATE INDEX "disabled_member_profiles_tierCode_tierUpdatedAt_idx" ON "disabled_member_profiles"("tierCode", "tierUpdatedAt" DESC);
CREATE INDEX "disabled_member_tier_change_logs_userId_createdAt_idx" ON "disabled_member_tier_change_logs"("userId", "createdAt" DESC);
ALTER TABLE "company_member_tier_change_logs" ADD CONSTRAINT "company_member_tier_change_logs_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "company_member_profiles"("companyId") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "disabled_member_tier_change_logs" ADD CONSTRAINT "disabled_member_tier_change_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "disabled_member_profiles"("userId") ON DELETE RESTRICT ON UPDATE CASCADE;
