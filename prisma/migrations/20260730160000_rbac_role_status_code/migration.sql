ALTER TABLE "rbac_roles" ADD COLUMN "status" TEXT NOT NULL DEFAULT 'active';

UPDATE "rbac_roles"
SET "status" = CASE WHEN "statusLabel" = '停用' THEN 'disabled' ELSE 'active' END;

ALTER TABLE "rbac_roles"
ADD CONSTRAINT "rbac_roles_status_check" CHECK ("status" IN ('active', 'disabled'));
