-- Historical migrations both introduced this table. Keep deployed history immutable and
-- make the final shape explicit for databases upgraded from either intermediate state.
CREATE INDEX IF NOT EXISTS "rbac_account_roles_roleId_idx" ON "rbac_account_roles"("roleId");

INSERT INTO "rbac_account_roles" ("accountId", "roleId")
SELECT account."id", role."id"
FROM "auth_accounts" AS account
JOIN "rbac_roles" AS role
  ON role."surface" = CASE WHEN account."surface" = 'admin' THEN 'platform' ELSE account."surface" END
 AND role."code" = account."roleCode"
WHERE account."roleCode" IS NOT NULL
ON CONFLICT ("accountId", "roleId") DO NOTHING;
