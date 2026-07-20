CREATE TABLE "system_configs" (
  "key" TEXT NOT NULL,
  "value" JSONB NOT NULL,
  "updatedByAccountId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "system_configs_pkey" PRIMARY KEY ("key")
);

CREATE INDEX "system_configs_updatedAt_idx" ON "system_configs"("updatedAt" DESC);
