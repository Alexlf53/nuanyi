-- MVP historical expectations are test data. New writes use the catalog leaf contract only.
DELETE FROM "miniapp_job_expectations";

ALTER TABLE "miniapp_job_expectations"
  ALTER COLUMN "jobCatalogLeafId" SET NOT NULL,
  ALTER COLUMN "jobCatalogLevel1Name" SET NOT NULL,
  ALTER COLUMN "jobCatalogLevel2Name" SET NOT NULL,
  ALTER COLUMN "standardJobName" SET NOT NULL;
