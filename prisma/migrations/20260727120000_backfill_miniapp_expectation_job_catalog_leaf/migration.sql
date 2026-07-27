-- Prefer legacy standard code when it equals a catalog leaf ID.
UPDATE "miniapp_job_expectations" expectation
SET "jobCatalogLeafId" = leaf.id, "jobCatalogLevel1Name" = leaf."level1Name", "jobCatalogLevel2Name" = leaf."level2Name", "standardJobName" = leaf.name
FROM "job_catalog_leaves" leaf
WHERE expectation."jobCatalogLeafId" IS NULL AND expectation."standardJobCode" = leaf.id;

-- Only names with one catalog leaf can otherwise be deterministically migrated.
WITH unique_leaves AS (
  SELECT leaf.id, leaf.name, leaf."level1Name", leaf."level2Name"
  FROM "job_catalog_leaves" leaf
  INNER JOIN (SELECT name FROM "job_catalog_leaves" GROUP BY name HAVING COUNT(*) = 1) names ON names.name = leaf.name
)
UPDATE "miniapp_job_expectations" expectation
SET "jobCatalogLeafId" = leaf.id,
    "jobCatalogLevel1Name" = leaf."level1Name",
    "jobCatalogLevel2Name" = leaf."level2Name",
    "standardJobName" = leaf.name
FROM unique_leaves leaf
WHERE expectation."jobCatalogLeafId" IS NULL
  AND expectation."standardJobName" = leaf.name;

-- A legacy record without an unambiguous leaf cannot satisfy the new DTO.
DELETE FROM "miniapp_job_expectations" WHERE "jobCatalogLeafId" IS NULL;

ALTER TABLE "miniapp_job_expectations"
  ALTER COLUMN "jobCatalogLeafId" SET NOT NULL,
  ALTER COLUMN "jobCatalogLevel1Name" SET NOT NULL,
  ALTER COLUMN "jobCatalogLevel2Name" SET NOT NULL,
  ALTER COLUMN "standardJobName" SET NOT NULL;

ALTER TABLE "miniapp_job_expectations"
  ADD CONSTRAINT "miniapp_job_expectations_jobCatalogLeafId_fkey"
  FOREIGN KEY ("jobCatalogLeafId") REFERENCES "job_catalog_leaves"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
