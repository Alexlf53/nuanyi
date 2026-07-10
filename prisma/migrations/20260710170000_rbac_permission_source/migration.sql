CREATE TABLE "rbac_permissions" (
    "code" TEXT NOT NULL,
    "surface" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rbac_permissions_pkey" PRIMARY KEY ("code")
);

CREATE TABLE "rbac_roles" (
    "id" TEXT NOT NULL,
    "surface" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "memberCount" INTEGER NOT NULL DEFAULT 0,
    "scopeLabel" TEXT,
    "menuScopeLabel" TEXT,
    "dataScopeLabel" TEXT,
    "statusLabel" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rbac_roles_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "rbac_role_permissions" (
    "roleId" TEXT NOT NULL,
    "permissionCode" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rbac_role_permissions_pkey" PRIMARY KEY ("roleId","permissionCode")
);

CREATE INDEX "rbac_permissions_surface_idx" ON "rbac_permissions"("surface");
CREATE INDEX "rbac_roles_surface_idx" ON "rbac_roles"("surface");
CREATE UNIQUE INDEX "rbac_roles_surface_code_key" ON "rbac_roles"("surface", "code");
CREATE INDEX "rbac_role_permissions_permissionCode_idx" ON "rbac_role_permissions"("permissionCode");

ALTER TABLE "rbac_role_permissions"
  ADD CONSTRAINT "rbac_role_permissions_roleId_fkey"
  FOREIGN KEY ("roleId") REFERENCES "rbac_roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "rbac_role_permissions"
  ADD CONSTRAINT "rbac_role_permissions_permissionCode_fkey"
  FOREIGN KEY ("permissionCode") REFERENCES "rbac_permissions"("code") ON DELETE CASCADE ON UPDATE CASCADE;
