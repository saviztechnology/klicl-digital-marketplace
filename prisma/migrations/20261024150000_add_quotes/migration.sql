CREATE TYPE "QuoteStatus" AS ENUM (
  'PENDING',
   'REVIEWING',
   'SENT',
   'ACCEPTED',
   'REJECTED',
   'EXPIRED'
);

CREATE TABLE "Quote" (
  "id" TEXT NOT NULL,
  "quoteNumber" TEXT NOT NULL,
  "customerName" TEXT NOT NULL,
  "customerEmail" TEXT,
  "customerPhone" TEXT,
  "organization" TEXT,
  "productId" INTEGER,
  "productName" TEXT NOT NULL,
  "quantity" INTEGER NOT NULL,
  "unitPrice" DECIMAL(12,2),
  "totalPrice" DECIMAL(12,2),
  "currency" TEXT NOT NULL DEFAULT 'TZS',
  "message" TEXT,
  "status" "QuoteStatus" NOT NULL DEFAULT 'PENDING',
  "adminNotes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "expiresAt" TIMESTAMP(3),
  CONSTRAINT "Quote_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Quote_quoteNumber_key"
ON "Quote"("quoteNumber");

CREATE INDEX "Quote_status_idx" ON "Quote"("status");
CREATE INDEX "Quote_createdAt_idx" ON "Quote"("createdAt");
CREATE INDEX "Quote_customerEmail_idx" ON "Quote"("customerEmail");
