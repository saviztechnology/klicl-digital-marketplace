-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "isTrending" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "Product_isTrending_idx" ON "Product"("isTrending");
