CREATE TABLE "station_messages" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "summary" TEXT NOT NULL,
  "relatedType" TEXT NOT NULL,
  "relatedId" TEXT NOT NULL,
  "readAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "station_messages_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "station_messages_userId_createdAt_idx" ON "station_messages"("userId", "createdAt" DESC);
CREATE INDEX "station_messages_userId_readAt_idx" ON "station_messages"("userId", "readAt");
