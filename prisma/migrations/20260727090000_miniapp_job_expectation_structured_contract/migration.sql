-- Keep historical free-text columns for MVP read compatibility. New writes use only structured fields.
ALTER TABLE "miniapp_job_expectations"
  ADD COLUMN "provinceCode" TEXT,
  ADD COLUMN "provinceName" TEXT,
  ADD COLUMN "cityCode" TEXT,
  ADD COLUMN "cityName" TEXT,
  ADD COLUMN "salaryMin" DECIMAL(12,2),
  ADD COLUMN "salaryMax" DECIMAL(12,2);
