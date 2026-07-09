CREATE TABLE "resume_attachments" (
  "id" TEXT NOT NULL,
  "resumeId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "applicationId" TEXT,
  "fileName" TEXT NOT NULL,
  "fileType" TEXT NOT NULL,
  "fileSize" INTEGER NOT NULL,
  "fileUrl" TEXT NOT NULL,
  "uploadedAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "resume_attachments_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "resume_attachments_resumeId_uploadedAt_idx"
ON "resume_attachments"("resumeId", "uploadedAt" DESC);

CREATE INDEX "resume_attachments_applicationId_uploadedAt_idx"
ON "resume_attachments"("applicationId", "uploadedAt" DESC);

CREATE INDEX "resume_attachments_userId_uploadedAt_idx"
ON "resume_attachments"("userId", "uploadedAt" DESC);

ALTER TABLE "resume_attachments"
ADD CONSTRAINT "resume_attachments_applicationId_fkey"
FOREIGN KEY ("applicationId") REFERENCES "applications"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
