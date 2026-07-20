ALTER TABLE "risk_events"
  ADD COLUMN "dispositionConclusion" TEXT,
  ADD COLUMN "dispositionNote" TEXT,
  ADD COLUMN "dispositionByAccountId" TEXT,
  ADD COLUMN "disposedAt" TIMESTAMP(3);

CREATE TABLE "risk_rules" (
  "id" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "objectType" TEXT NOT NULL,
  "scenario" TEXT NOT NULL,
  "level" TEXT NOT NULL,
  "action" TEXT,
  "enabled" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "risk_rules_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "risk_rules_code_key" ON "risk_rules"("code");
CREATE INDEX "risk_rules_enabled_scenario_idx" ON "risk_rules"("enabled", "scenario");
