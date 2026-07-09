CREATE TABLE "marketing_contact_leads" (
  "id" TEXT NOT NULL,
  "identity" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "companyName" TEXT,
  "contactName" TEXT,
  "position" TEXT,
  "jobseekerName" TEXT,
  "selfJobSeeking" TEXT,
  "disabilityType" TEXT,
  "disabilityLevel" TEXT,
  "hasCertificate" BOOLEAN,
  "assignedTo" TEXT,
  "assignedStaffId" TEXT,
  "latestRemark" TEXT,
  "completionReason" TEXT,
  "statusStartedAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "marketing_contact_leads_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "marketing_contact_lead_follow_records" (
  "id" TEXT NOT NULL,
  "leadId" TEXT NOT NULL,
  "contactTarget" TEXT NOT NULL,
  "contactResult" TEXT NOT NULL,
  "note" TEXT,
  "nextFollowAt" TIMESTAMP(3),
  "operatorId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "marketing_contact_lead_follow_records_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "marketing_contact_leads_identity_createdAt_idx"
ON "marketing_contact_leads"("identity", "createdAt" DESC);

CREATE INDEX "marketing_contact_leads_status_statusStartedAt_idx"
ON "marketing_contact_leads"("status", "statusStartedAt" DESC);

CREATE INDEX "marketing_contact_lead_follow_records_leadId_createdAt_idx"
ON "marketing_contact_lead_follow_records"("leadId", "createdAt" DESC);

ALTER TABLE "marketing_contact_lead_follow_records"
ADD CONSTRAINT "marketing_contact_lead_follow_records_leadId_fkey"
FOREIGN KEY ("leadId") REFERENCES "marketing_contact_leads"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;
