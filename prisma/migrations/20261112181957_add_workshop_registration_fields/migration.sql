/*
  Warnings:

  - A unique constraint covering the columns `[workshopId,clerkUserId]` on the table `WorkshopRegistration` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "WorkshopRegistration" DROP CONSTRAINT "WorkshopRegistration_workshopId_fkey";

-- AlterTable
ALTER TABLE "WorkshopRegistration" ADD COLUMN     "message" TEXT NOT NULL DEFAULT '';

-- CreateIndex
CREATE UNIQUE INDEX "WorkshopRegistration_workshopId_clerkUserId_key" ON "WorkshopRegistration"("workshopId", "clerkUserId");

-- AddForeignKey
ALTER TABLE "WorkshopRegistration" ADD CONSTRAINT "WorkshopRegistration_workshopId_fkey" FOREIGN KEY ("workshopId") REFERENCES "Workshop"("id") ON DELETE CASCADE ON UPDATE CASCADE;
