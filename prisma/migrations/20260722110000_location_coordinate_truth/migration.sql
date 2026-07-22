ALTER TABLE "jobs"
ADD COLUMN "coordinateSystem" TEXT NOT NULL DEFAULT 'BD-09';

ALTER TABLE "company_profile_contents"
ADD COLUMN "address" TEXT,
ADD COLUMN "latitude" DECIMAL(10, 7),
ADD COLUMN "longitude" DECIMAL(10, 7),
ADD COLUMN "coordinateSystem" TEXT;
