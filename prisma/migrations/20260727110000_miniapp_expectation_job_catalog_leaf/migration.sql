ALTER TABLE "miniapp_job_expectations"
  ADD COLUMN "jobCatalogLeafId" TEXT,
  ADD COLUMN "jobCatalogLevel1Name" TEXT,
  ADD COLUMN "jobCatalogLevel2Name" TEXT;
CREATE INDEX "miniapp_job_expectations_jobCatalogLeafId_idx" ON "miniapp_job_expectations"("jobCatalogLeafId");
