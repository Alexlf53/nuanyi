ALTER TYPE "FilePurpose" ADD VALUE IF NOT EXISTS 'company_album';

CREATE TABLE "company_album_items" (
  "id" TEXT NOT NULL,
  "companyId" TEXT NOT NULL,
  "fileId" TEXT NOT NULL,
  "uploadToken" TEXT NOT NULL,
  "displayOrder" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "company_album_items_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "company_album_items_fileId_key" ON "company_album_items"("fileId");
CREATE INDEX "company_album_items_companyId_displayOrder_idx"
ON "company_album_items"("companyId", "displayOrder");

ALTER TABLE "company_album_items"
ADD CONSTRAINT "company_album_items_fileId_fkey"
FOREIGN KEY ("fileId") REFERENCES "files"("id") ON DELETE CASCADE ON UPDATE CASCADE;
