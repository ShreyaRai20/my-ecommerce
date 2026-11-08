/*
  Warnings:

  - You are about to drop the column `durationMinutes` on the `Service` table.
  - You are about to drop the column `price` on the `Service` table.
  - Existing duration and price data will be migrated to ServiceOption.
*/

-- 1. Create ServiceOption table
CREATE TABLE "ServiceOption" (
    "id" TEXT NOT NULL,
    "serviceId" TEXT NOT NULL,
    "durationMinutes" INTEGER NOT NULL,
    "price" INTEGER,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ServiceOption_pkey" PRIMARY KEY ("id")
);

-- 2. Create index
CREATE INDEX "ServiceOption_serviceId_position_idx"
ON "ServiceOption"("serviceId", "position");

-- 3. Create foreign key
ALTER TABLE "ServiceOption"
ADD CONSTRAINT "ServiceOption_serviceId_fkey"
FOREIGN KEY ("serviceId")
REFERENCES "Service"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;

-- 4. Migrate existing duration and price data
INSERT INTO "ServiceOption" (
    "id",
    "serviceId",
    "durationMinutes",
    "price",
    "position"
)
SELECT
    'opt_' || "id",
    "id",
    "durationMinutes",
    "price",
    0
FROM "Service";

-- 5. Drop old columns only after migrating the data
ALTER TABLE "Service"
DROP COLUMN "durationMinutes",
DROP COLUMN "price";