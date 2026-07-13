CREATE TABLE IF NOT EXISTS "auth_accounts" (
  "id" TEXT NOT NULL,
  "surface" TEXT NOT NULL,
  "accountKey" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "passwordSalt" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "companyId" TEXT,
  "userId" TEXT,
  "roleCode" TEXT,
  "mustChangePassword" BOOLEAN NOT NULL DEFAULT false,
  "displayName" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "auth_accounts_pkey" PRIMARY KEY ("id")
);
ALTER TABLE "auth_accounts" ADD COLUMN IF NOT EXISTS "roleCode" TEXT;
ALTER TABLE "auth_accounts" ADD COLUMN IF NOT EXISTS "mustChangePassword" BOOLEAN NOT NULL DEFAULT false;
CREATE UNIQUE INDEX IF NOT EXISTS "auth_accounts_accountKey_key" ON "auth_accounts"("accountKey");
CREATE INDEX IF NOT EXISTS "auth_accounts_surface_phone_idx" ON "auth_accounts"("surface", "phone");

CREATE TABLE IF NOT EXISTS "auth_sessions" (
  "token" TEXT NOT NULL,
  "surface" TEXT NOT NULL,
  "accountId" TEXT NOT NULL,
  "companyId" TEXT,
  "userId" TEXT,
  "roleCode" TEXT,
  "mustChangePassword" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "auth_sessions_pkey" PRIMARY KEY ("token")
);
CREATE INDEX IF NOT EXISTS "auth_sessions_accountId_createdAt_idx" ON "auth_sessions"("accountId", "createdAt" DESC);
