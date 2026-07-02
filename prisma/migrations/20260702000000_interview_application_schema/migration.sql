-- CreateTable
CREATE TABLE "applications" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "jobGroupId" TEXT NOT NULL,
    "jobTitle" TEXT NOT NULL,
    "resumeSnapshotId" TEXT NOT NULL,
    "resumeSnapshot" JSONB NOT NULL,
    "status" TEXT NOT NULL,
    "statusSource" TEXT NOT NULL,
    "sourceOperator" TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL,
    "viewedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_status_histories" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "fromStatus" TEXT,
    "toStatus" TEXT NOT NULL,
    "sourceType" TEXT NOT NULL,
    "operatorId" TEXT,
    "remark" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "application_status_histories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "interviews" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "roundIndex" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "interviewTime" TIMESTAMP(3),
    "interviewMethod" TEXT,
    "interviewAddress" TEXT,
    "contactName" TEXT,
    "contactMobile" TEXT,
    "remark" TEXT,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "interviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "interview_status_histories" (
    "id" TEXT NOT NULL,
    "interviewId" TEXT NOT NULL,
    "fromStatus" TEXT,
    "toStatus" TEXT NOT NULL,
    "sourceType" TEXT NOT NULL,
    "operatorId" TEXT,
    "remark" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "interview_status_histories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_leads" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "candidateName" TEXT,
    "candidateMobileMasked" TEXT,
    "companyId" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "jobTitle" TEXT NOT NULL,
    "applicationStatus" TEXT NOT NULL,
    "leadStatus" TEXT NOT NULL,
    "statusStartedAt" TIMESTAMP(3) NOT NULL,
    "assignedTo" TEXT,
    "assignedStaffId" TEXT,
    "nextFollowAt" TIMESTAMP(3),
    "timeoutType" TEXT,
    "priority" TEXT NOT NULL,
    "latestRemark" TEXT,
    "completionReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "application_leads_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_lead_follow_records" (
    "id" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "contactTarget" TEXT NOT NULL,
    "contactResult" TEXT NOT NULL,
    "note" TEXT,
    "demandTags" JSONB NOT NULL,
    "nextFollowAt" TIMESTAMP(3),
    "operatorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "application_lead_follow_records_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "applications_userId_jobGroupId_key" ON "applications"("userId", "jobGroupId");

-- CreateIndex
CREATE INDEX "applications_companyId_status_updatedAt_idx" ON "applications"("companyId", "status", "updatedAt" DESC);

-- CreateIndex
CREATE INDEX "applications_companyId_updatedAt_idx" ON "applications"("companyId", "updatedAt" DESC);

-- CreateIndex
CREATE INDEX "applications_userId_submittedAt_idx" ON "applications"("userId", "submittedAt" DESC);

-- CreateIndex
CREATE INDEX "applications_jobId_idx" ON "applications"("jobId");

-- CreateIndex
CREATE INDEX "application_status_histories_applicationId_createdAt_idx" ON "application_status_histories"("applicationId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "application_status_histories_toStatus_createdAt_idx" ON "application_status_histories"("toStatus", "createdAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "interviews_applicationId_roundIndex_key" ON "interviews"("applicationId", "roundIndex");

-- CreateIndex
CREATE INDEX "interviews_applicationId_updatedAt_idx" ON "interviews"("applicationId", "updatedAt" DESC);

-- CreateIndex
CREATE INDEX "interviews_status_updatedAt_idx" ON "interviews"("status", "updatedAt" DESC);

-- CreateIndex
CREATE INDEX "interview_status_histories_interviewId_createdAt_idx" ON "interview_status_histories"("interviewId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "interview_status_histories_toStatus_createdAt_idx" ON "interview_status_histories"("toStatus", "createdAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "application_leads_applicationId_key" ON "application_leads"("applicationId");

-- CreateIndex
CREATE INDEX "application_leads_leadStatus_statusStartedAt_idx" ON "application_leads"("leadStatus", "statusStartedAt" DESC);

-- CreateIndex
CREATE INDEX "application_leads_companyId_leadStatus_updatedAt_idx" ON "application_leads"("companyId", "leadStatus", "updatedAt" DESC);

-- CreateIndex
CREATE INDEX "application_leads_userId_createdAt_idx" ON "application_leads"("userId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "application_leads_jobId_idx" ON "application_leads"("jobId");

-- CreateIndex
CREATE INDEX "application_lead_follow_records_leadId_createdAt_idx" ON "application_lead_follow_records"("leadId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "application_lead_follow_records_operatorId_createdAt_idx" ON "application_lead_follow_records"("operatorId", "createdAt" DESC);

-- AddForeignKey
ALTER TABLE "applications" ADD CONSTRAINT "applications_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "jobs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_status_histories" ADD CONSTRAINT "application_status_histories_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interviews" ADD CONSTRAINT "interviews_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interview_status_histories" ADD CONSTRAINT "interview_status_histories_interviewId_fkey" FOREIGN KEY ("interviewId") REFERENCES "interviews"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_leads" ADD CONSTRAINT "application_leads_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_leads" ADD CONSTRAINT "application_leads_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "jobs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_lead_follow_records" ADD CONSTRAINT "application_lead_follow_records_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "application_leads"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
