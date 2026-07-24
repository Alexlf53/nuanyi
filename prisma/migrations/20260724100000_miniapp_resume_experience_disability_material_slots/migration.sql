ALTER TABLE "disability_certification_materials" ADD COLUMN IF NOT EXISTS "materialType" TEXT;

CREATE TABLE "disability_certification_material_drafts" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "materialType" TEXT NOT NULL,
  "fileName" TEXT NOT NULL,
  "fileUrl" TEXT NOT NULL,
  "mimeType" TEXT,
  "fileSize" INTEGER,
  "uploadToken" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "disability_certification_material_drafts_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "disability_certification_material_drafts_userId_materialType_createdAt_idx"
ON "disability_certification_material_drafts"("userId", "materialType", "createdAt" DESC);
