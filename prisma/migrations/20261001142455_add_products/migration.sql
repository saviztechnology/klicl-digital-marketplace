-- CreateEnum
CREATE TYPE "ProductCategory" AS ENUM ('DEFENCE_BOOTS', 'SCHOOL_SHOES', 'SAFETY_FOOTWEAR', 'CIVILIAN_SHOES', 'SLIPPERS', 'LEATHER', 'LEATHER_ARTICLES', 'SOLES');

-- CreateTable
CREATE TABLE "Product" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "sku" TEXT NOT NULL,
    "category" "ProductCategory" NOT NULL,
    "brand" TEXT,
    "shortDescription" TEXT,
    "description" TEXT,
    "materials" TEXT,
    "suitableFor" TEXT,
    "targetCustomer" TEXT,
    "sellingPoints" TEXT,
    "features" TEXT,
    "sizes" TEXT,
    "colors" TEXT,
    "customizationAvailable" BOOLEAN NOT NULL DEFAULT false,
    "warranty" TEXT,
    "price" DECIMAL(12,2) NOT NULL,
    "stockQuantity" INTEGER NOT NULL DEFAULT 0,
    "minimumOrderQuantity" INTEGER NOT NULL DEFAULT 1,
    "leadTime" TEXT,
    "image" TEXT,
    "videoUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Product_sku_key" ON "Product"("sku");

-- CreateIndex
CREATE INDEX "Product_category_idx" ON "Product"("category");

-- CreateIndex
CREATE INDEX "Product_isActive_idx" ON "Product"("isActive");

-- CreateIndex
CREATE INDEX "Product_createdAt_idx" ON "Product"("createdAt");
