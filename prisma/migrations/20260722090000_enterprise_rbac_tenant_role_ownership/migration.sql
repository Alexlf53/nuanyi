ALTER TABLE "rbac_roles" ADD COLUMN "companyId" TEXT;

CREATE INDEX "rbac_roles_surface_companyId_idx" ON "rbac_roles"("surface", "companyId");
