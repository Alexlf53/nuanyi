ALTER TABLE "miniapp_job_expectations"
  ALTER COLUMN "standardJobName" SET NOT NULL,
  ADD CONSTRAINT "miniapp_job_expectations_jobCatalogLeafId_fkey"
  FOREIGN KEY ("jobCatalogLeafId") REFERENCES "job_catalog_leaves"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
