CREATE TYPE "FileOwnerType" AS ENUM ('company', 'user', 'platform');

CREATE TYPE "FilePurpose" AS ENUM (
  'business_license',
  'company_logo',
  'disability_certificate',
  'resume_attachment'
);

CREATE TABLE "files" (
  "id" TEXT NOT NULL,
  "fileName" TEXT NOT NULL,
  "mimeType" TEXT,
  "fileSize" INTEGER,
  "publicUrl" TEXT NOT NULL,
  "ownerType" "FileOwnerType" NOT NULL,
  "ownerId" TEXT NOT NULL,
  "purpose" "FilePurpose" NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "files_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "files_ownerType_ownerId_createdAt_idx"
ON "files"("ownerType", "ownerId", "createdAt" DESC);

CREATE INDEX "files_purpose_createdAt_idx"
ON "files"("purpose", "createdAt" DESC);
