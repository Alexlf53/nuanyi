CREATE TABLE "administrative_divisions" (
  "code" VARCHAR(9) NOT NULL,
  "name" TEXT NOT NULL,
  "level" INTEGER NOT NULL,
  "parentCode" VARCHAR(9),
  "sourceVersion" TEXT NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "administrative_divisions_pkey" PRIMARY KEY ("code"),
  CONSTRAINT "administrative_divisions_level_check" CHECK ("level" IN (1, 2, 3))
);

CREATE INDEX "administrative_divisions_parentCode_level_idx"
  ON "administrative_divisions"("parentCode", "level");

CREATE INDEX "administrative_divisions_level_isActive_idx"
  ON "administrative_divisions"("level", "isActive");
