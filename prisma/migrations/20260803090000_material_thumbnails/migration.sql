CREATE TABLE "material_thumbnails" (
  "fileId" TEXT NOT NULL,
  "width" INTEGER NOT NULL,
  "bytes" BYTEA NOT NULL,
  "mimeType" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "material_thumbnails_pkey" PRIMARY KEY ("fileId", "width")
);
