CREATE TABLE "risk_events" (
  "id" TEXT NOT NULL,
  "objectType" TEXT NOT NULL,
  "objectId" TEXT NOT NULL,
  "scenario" TEXT NOT NULL,
  "level" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "action" TEXT,
  "reason" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "risk_events_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "risk_events_createdAt_idx" ON "risk_events"("createdAt" DESC);
CREATE INDEX "risk_events_objectType_objectId_idx" ON "risk_events"("objectType", "objectId");
