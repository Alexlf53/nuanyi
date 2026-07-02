-- CreateTable
CREATE TABLE "jobs" (
    "id" TEXT NOT NULL,
    "jobGroupId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "publisherAccountId" TEXT,
    "title" TEXT NOT NULL,
    "salaryMode" TEXT NOT NULL,
    "salaryMin" INTEGER,
    "salaryMax" INTEGER,
    "headcount" INTEGER NOT NULL,
    "experienceRequirement" TEXT NOT NULL,
    "educationRequirement" TEXT NOT NULL,
    "tags" JSONB,
    "accessibilityTags" JSONB,
    "description" TEXT NOT NULL,
    "workTime" TEXT,
    "benefits" JSONB,
    "province" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "district" TEXT,
    "address" TEXT NOT NULL,
    "latitude" DECIMAL(10,7) NOT NULL,
    "longitude" DECIMAL(10,7) NOT NULL,
    "status" TEXT NOT NULL,
    "rejectReason" TEXT,
    "submittedAt" TIMESTAMP(3),
    "reviewedAt" TIMESTAMP(3),
    "publishedAt" TIMESTAMP(3),
    "offlineAt" TIMESTAMP(3),
    "currentAuditTaskId" TEXT,
    "latestUpdatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_audit_tasks" (
    "id" TEXT NOT NULL,
    "auditType" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "jobGroupId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "rejectReason" TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL,
    "reviewedAt" TIMESTAMP(3),
    "reviewerId" TEXT,
    "latestUpdatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "job_audit_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_audit_histories" (
    "id" TEXT NOT NULL,
    "auditTaskId" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "fromStatus" TEXT,
    "toStatus" TEXT NOT NULL,
    "operation" TEXT NOT NULL,
    "operatorId" TEXT,
    "remark" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "job_audit_histories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_operation_logs" (
    "id" TEXT NOT NULL,
    "auditTaskId" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "operation" TEXT NOT NULL,
    "operatorId" TEXT,
    "remark" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "job_operation_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "jobs_companyId_updatedAt_idx" ON "jobs"("companyId", "updatedAt" DESC);

-- CreateIndex
CREATE INDEX "jobs_status_updatedAt_idx" ON "jobs"("status", "updatedAt" DESC);

-- CreateIndex
CREATE INDEX "jobs_status_publishedAt_idx" ON "jobs"("status", "publishedAt" DESC);

-- CreateIndex
CREATE INDEX "jobs_currentAuditTaskId_idx" ON "jobs"("currentAuditTaskId");

-- CreateIndex
CREATE INDEX "jobs_deletedAt_idx" ON "jobs"("deletedAt");

-- CreateIndex
CREATE INDEX "jobs_jobGroupId_idx" ON "jobs"("jobGroupId");

-- CreateIndex
CREATE INDEX "job_audit_tasks_auditType_status_latestUpdatedAt_idx" ON "job_audit_tasks"("auditType", "status", "latestUpdatedAt" DESC);

-- CreateIndex
CREATE INDEX "job_audit_tasks_jobId_idx" ON "job_audit_tasks"("jobId");

-- CreateIndex
CREATE INDEX "job_audit_tasks_companyId_latestUpdatedAt_idx" ON "job_audit_tasks"("companyId", "latestUpdatedAt" DESC);

-- CreateIndex
CREATE INDEX "job_audit_histories_auditTaskId_createdAt_idx" ON "job_audit_histories"("auditTaskId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "job_audit_histories_jobId_createdAt_idx" ON "job_audit_histories"("jobId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "job_operation_logs_auditTaskId_createdAt_idx" ON "job_operation_logs"("auditTaskId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "job_operation_logs_jobId_createdAt_idx" ON "job_operation_logs"("jobId", "createdAt" DESC);

-- AddForeignKey
ALTER TABLE "job_audit_tasks" ADD CONSTRAINT "job_audit_tasks_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "jobs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_audit_histories" ADD CONSTRAINT "job_audit_histories_auditTaskId_fkey" FOREIGN KEY ("auditTaskId") REFERENCES "job_audit_tasks"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_audit_histories" ADD CONSTRAINT "job_audit_histories_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "jobs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_operation_logs" ADD CONSTRAINT "job_operation_logs_auditTaskId_fkey" FOREIGN KEY ("auditTaskId") REFERENCES "job_audit_tasks"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_operation_logs" ADD CONSTRAINT "job_operation_logs_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "jobs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
