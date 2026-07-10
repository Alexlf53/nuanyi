CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "schemaVersion" INTEGER NOT NULL,
    "correlationIdPresent" BOOLEAN NOT NULL,
    "actorKind" TEXT,
    "resourceKind" TEXT,
    "action" TEXT,
    "outcome" TEXT,
    "operatorName" TEXT,
    "module" TEXT,
    "actionLabel" TEXT,
    "targetObject" TEXT,
    "beforeStatus" TEXT,
    "afterStatus" TEXT,
    "result" TEXT,
    "operatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "audit_logs_operatedAt_idx" ON "audit_logs"("operatedAt" DESC);
CREATE INDEX "audit_logs_category_operatedAt_idx" ON "audit_logs"("category", "operatedAt" DESC);
CREATE INDEX "audit_logs_operatorName_operatedAt_idx" ON "audit_logs"("operatorName", "operatedAt" DESC);
