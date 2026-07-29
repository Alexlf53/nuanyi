CREATE TABLE "company_job_addresses" (
  "id" TEXT NOT NULL,
  "companyId" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "province" TEXT NOT NULL,
  "city" TEXT NOT NULL,
  "district" TEXT NOT NULL,
  "address" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "company_job_addresses_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "company_job_addresses_companyId_createdAt_idx"
ON "company_job_addresses"("companyId", "createdAt" DESC);
