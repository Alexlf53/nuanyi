CREATE TABLE IF NOT EXISTS "rbac_account_roles" (
  "accountId" TEXT NOT NULL,
  "roleId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "rbac_account_roles_pkey" PRIMARY KEY ("accountId", "roleId"),
  CONSTRAINT "rbac_account_roles_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "auth_accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "rbac_account_roles_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "rbac_roles"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "rbac_account_roles_roleId_idx" ON "rbac_account_roles"("roleId");

INSERT INTO "rbac_account_roles" ("accountId", "roleId")
SELECT account."id", role."id"
FROM "auth_accounts" AS account
JOIN "rbac_roles" AS role
  ON role."surface" = CASE WHEN account."surface" = 'admin' THEN 'platform' ELSE account."surface" END
 AND role."code" = account."roleCode"
WHERE account."roleCode" IS NOT NULL
ON CONFLICT ("accountId", "roleId") DO NOTHING;
