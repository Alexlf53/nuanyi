-- CreateTable
CREATE TABLE "disability_certification_applications" (
    "id" TEXT NOT NULL,
    "auditTaskId" TEXT NOT NULL,
    "auditType" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "applicantName" TEXT,
    "applicantMobile" TEXT,
    "applicantMobileMasked" TEXT,
    "applicantRealName" TEXT,
    "disabilityType" TEXT NOT NULL,
    "disabilityLevel" TEXT,
    "certificateNumber" TEXT NOT NULL,
    "certificateNumberMasked" TEXT NOT NULL,
    "certificateValidFrom" TIMESTAMP(3),
    "certificateValidTo" TIMESTAMP(3),
    "status" TEXT NOT NULL,
    "rejectReason" TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL,
    "reviewedAt" TIMESTAMP(3),
    "latestUpdatedAt" TIMESTAMP(3) NOT NULL,
    "reviewerId" TEXT,
    "riskResult" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "disability_certification_applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "disability_certification_materials" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "mimeType" TEXT,
    "fileSize" INTEGER,
    "storageProvider" TEXT,
    "storageRef" TEXT,
    "uploadedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "disability_certification_materials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "disability_certification_status_histories" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "fromStatus" TEXT,
    "toStatus" TEXT NOT NULL,
    "operatorId" TEXT,
    "remark" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "disability_certification_status_histories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "disability_certification_operation_logs" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "operation" TEXT NOT NULL,
    "operatorId" TEXT,
    "remark" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "disability_certification_operation_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "disability_certification_applications_auditTaskId_key" ON "disability_certification_applications"("auditTaskId");

-- CreateIndex
CREATE INDEX "disability_certification_applications_auditType_status_latestUpdatedAt_idx" ON "disability_certification_applications"("auditType", "status", "latestUpdatedAt" DESC);

-- CreateIndex
CREATE INDEX "disability_certification_applications_userId_latestUpdatedAt_idx" ON "disability_certification_applications"("userId", "latestUpdatedAt" DESC);

-- CreateIndex
CREATE INDEX "disability_certification_applications_reviewerId_reviewedAt_idx" ON "disability_certification_applications"("reviewerId", "reviewedAt" DESC);

-- CreateIndex
CREATE INDEX "disability_certification_materials_applicationId_uploadedAt_idx" ON "disability_certification_materials"("applicationId", "uploadedAt" DESC);

-- CreateIndex
CREATE INDEX "disability_certification_status_histories_applicationId_createdAt_idx" ON "disability_certification_status_histories"("applicationId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "disability_certification_status_histories_toStatus_createdAt_idx" ON "disability_certification_status_histories"("toStatus", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "disability_certification_operation_logs_applicationId_createdAt_idx" ON "disability_certification_operation_logs"("applicationId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "disability_certification_operation_logs_operatorId_createdAt_idx" ON "disability_certification_operation_logs"("operatorId", "createdAt" DESC);

-- AddForeignKey
ALTER TABLE "disability_certification_materials" ADD CONSTRAINT "disability_certification_materials_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "disability_certification_applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disability_certification_status_histories" ADD CONSTRAINT "disability_certification_status_histories_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "disability_certification_applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disability_certification_operation_logs" ADD CONSTRAINT "disability_certification_operation_logs_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "disability_certification_applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
