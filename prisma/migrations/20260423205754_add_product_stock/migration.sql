-- CreateEnum
CREATE TYPE "ProductStockStatus" AS ENUM ('IN_STOCK', 'OUT_OF_STOCK');

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "stockQty" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "stockStatus" "ProductStockStatus" NOT NULL DEFAULT 'OUT_OF_STOCK';

-- CreateIndex
CREATE INDEX "Product_stockStatus_createdAt_idx" ON "Product"("stockStatus", "createdAt");
