CREATE TABLE "material_contents" (
  "fileId" TEXT NOT NULL,
  "bytes" BYTEA NOT NULL,
  "mimeType" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "material_contents_pkey" PRIMARY KEY ("fileId")
);

CREATE TABLE "dev_material_upload_sessions" (
  "uploadToken" TEXT NOT NULL,
  "fileId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "fileName" TEXT NOT NULL,
  "mimeType" TEXT,
  "fileSize" INTEGER,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "uploaded" BOOLEAN NOT NULL DEFAULT false,
  "consumed" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "dev_material_upload_sessions_pkey" PRIMARY KEY ("uploadToken")
);

CREATE UNIQUE INDEX "dev_material_upload_sessions_fileId_key" ON "dev_material_upload_sessions"("fileId");
CREATE INDEX "dev_material_upload_sessions_userId_createdAt_idx" ON "dev_material_upload_sessions"("userId", "createdAt" DESC);
