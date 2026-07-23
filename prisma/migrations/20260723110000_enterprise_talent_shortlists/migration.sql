CREATE TABLE "enterprise_talent_shortlists" (
  "id" TEXT NOT NULL,
  "companyId" TEXT NOT NULL,
  "candidateId" TEXT NOT NULL,
  "createdByAccountId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "enterprise_talent_shortlists_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "enterprise_talent_shortlists_companyId_candidateId_key"
  ON "enterprise_talent_shortlists"("companyId", "candidateId");

CREATE INDEX "enterprise_talent_shortlists_companyId_createdAt_idx"
  ON "enterprise_talent_shortlists"("companyId", "createdAt" DESC);

INSERT INTO "rbac_permissions" ("code", "surface", "name", "type", "description")
VALUES (
  'enterprise.talent.shortlist',
  'enterprise',
  '人才待定维护',
  'button',
  '将已匹配候选人加入企业人才池待定列表。'
)
ON CONFLICT ("code") DO UPDATE
SET "name" = EXCLUDED."name", "type" = EXCLUDED."type", "description" = EXCLUDED."description";

INSERT INTO "rbac_role_permissions" ("roleId", "permissionCode")
SELECT "id", 'enterprise.talent.shortlist'
FROM "rbac_roles"
WHERE "surface" = 'enterprise' AND "code" IN ('enterprise_admin', 'enterprise_hr')
ON CONFLICT ("roleId", "permissionCode") DO NOTHING;
