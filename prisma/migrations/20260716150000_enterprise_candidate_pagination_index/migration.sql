CREATE INDEX "applications_companyId_userId_updatedAt_idx"
ON "applications"("companyId", "userId", "updatedAt" DESC);
