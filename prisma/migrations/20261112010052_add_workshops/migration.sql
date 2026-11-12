-- CreateEnum
CREATE TYPE "WorkshopStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateEnum
CREATE TYPE "WorkshopFormat" AS ENUM ('ONLINE', 'IN_PERSON');

-- CreateTable
CREATE TABLE "Workshop" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "shortDescription" TEXT NOT NULL DEFAULT '',
    "description" TEXT NOT NULL DEFAULT '',
    "status" "WorkshopStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "coverUrl" TEXT,
    "coverKey" TEXT,
    "format" "WorkshopFormat" NOT NULL DEFAULT 'ONLINE',
    "venue" TEXT NOT NULL DEFAULT '',
    "seats" INTEGER NOT NULL,
    "fee" INTEGER NOT NULL,
    "datesAnnounced" BOOLEAN NOT NULL DEFAULT true,
    "datesNote" TEXT NOT NULL DEFAULT '',
    "details" JSONB NOT NULL DEFAULT '[]',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Workshop_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkshopDay" (
    "id" TEXT NOT NULL,
    "workshopId" TEXT NOT NULL,
    "startsAt" TIMESTAMPTZ(3) NOT NULL,
    "endsAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "WorkshopDay_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Workshop_slug_key" ON "Workshop"("slug");

-- CreateIndex
CREATE INDEX "Workshop_status_createdAt_idx" ON "Workshop"("status", "createdAt");

-- CreateIndex
CREATE INDEX "WorkshopDay_workshopId_startsAt_idx" ON "WorkshopDay"("workshopId", "startsAt");

-- AddForeignKey
ALTER TABLE "WorkshopDay" ADD CONSTRAINT "WorkshopDay_workshopId_fkey" FOREIGN KEY ("workshopId") REFERENCES "Workshop"("id") ON DELETE CASCADE ON UPDATE CASCADE;
