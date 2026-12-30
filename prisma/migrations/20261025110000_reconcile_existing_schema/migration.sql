CREATE TYPE "OrderItemHandoverStatus" AS ENUM (
    'PENDING',
    'PARTIALLY_HANDED_OVER',
    'HANDED_OVER',
    'DAMAGED',
    'CANCELLED'
);

CREATE TYPE "StockMovementType" AS ENUM (
    'STOCK_IN',
    'STOCK_RESERVED',
    'STOCK_RELEASED',
    'STOCK_HANDED_OVER',
    'STOCK_DAMAGED',
    'STOCK_ADJUSTED'
);

ALTER TYPE "OrderStatus" ADD VALUE 'PARTIALLY_FULFILLED';
ALTER TYPE "Permission" ADD VALUE 'MANAGE_SHOP_STAFF';

ALTER TABLE "Order"
ADD COLUMN "totalDamagedQuantity" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "totalHandedOverQuantity" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "totalOrderedQuantity" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "totalPendingQuantity" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "OrderItem"
ADD COLUMN "damagedQuantity" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "handedOverQuantity" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "handoverStatus" "OrderItemHandoverStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN "pendingQuantity" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "Product"
ADD COLUMN "reservedQuantity" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "Quote"
ADD COLUMN "organizationId" TEXT;

ALTER TABLE "SupplyRequest"
ADD COLUMN "collectionDirections" TEXT,
ADD COLUMN "collectionDistrict" TEXT,
ADD COLUMN "collectionRegion" TEXT,
ADD COLUMN "collectionStreet" TEXT,
ADD COLUMN "collectionWard" TEXT,
ADD COLUMN "deliveryArrangement" TEXT NOT NULL DEFAULT 'SUPPLIER_DELIVERS';

CREATE TABLE "StockMovement" (
    "id" SERIAL NOT NULL,
    "productId" INTEGER NOT NULL,
    "orderId" INTEGER,
    "type" "StockMovementType" NOT NULL,
    "quantity" INTEGER NOT NULL,
    "stockBefore" INTEGER NOT NULL,
    "stockAfter" INTEGER NOT NULL,
    "reservedBefore" INTEGER NOT NULL,
    "reservedAfter" INTEGER NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "StockMovement_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "StockMovement_productId_idx" ON "StockMovement"("productId");
CREATE INDEX "StockMovement_orderId_idx" ON "StockMovement"("orderId");
CREATE INDEX "StockMovement_type_idx" ON "StockMovement"("type");
CREATE INDEX "StockMovement_createdAt_idx" ON "StockMovement"("createdAt");

CREATE INDEX "OrderItem_handoverStatus_idx" ON "OrderItem"("handoverStatus");
CREATE INDEX "Product_stockQuantity_idx" ON "Product"("stockQuantity");
CREATE INDEX "Product_reservedQuantity_idx" ON "Product"("reservedQuantity");
CREATE INDEX "Quote_organizationId_idx" ON "Quote"("organizationId");

ALTER TABLE "StockMovement"
ADD CONSTRAINT "StockMovement_productId_fkey"
FOREIGN KEY ("productId") REFERENCES "Product"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "StockMovement"
ADD CONSTRAINT "StockMovement_orderId_fkey"
FOREIGN KEY ("orderId") REFERENCES "Order"("id")
ON DELETE SET NULL ON UPDATE CASCADE;