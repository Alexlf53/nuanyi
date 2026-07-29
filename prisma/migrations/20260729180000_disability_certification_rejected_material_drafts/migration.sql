CREATE TABLE "disability_certification_material_draft_sessions" (
  "userId" TEXT NOT NULL,
  "initializedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "disability_certification_material_draft_sessions_pkey" PRIMARY KEY ("userId")
);
