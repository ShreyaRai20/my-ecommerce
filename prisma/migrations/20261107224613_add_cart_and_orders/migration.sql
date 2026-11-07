-- CreateTable
CREATE TABLE "CartItem" (
    "id" TEXT NOT NULL,
    "clerkUserId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "size" TEXT NOT NULL DEFAULT '',
    "quantity" INTEGER NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CartItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CartItem_clerkUserId_idx" ON "CartItem"("clerkUserId");

-- CreateIndex
CREATE UNIQUE INDEX "CartItem_clerkUserId_productId_size_key" ON "CartItem"("clerkUserId", "productId", "size");

-- AddForeignKey
ALTER TABLE "CartItem" ADD CONSTRAINT "CartItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
