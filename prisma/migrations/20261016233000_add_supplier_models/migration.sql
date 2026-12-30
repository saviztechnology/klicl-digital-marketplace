CREATE TYPE "SupplyRequestStatus" AS ENUM (
  'PENDING',
  'UNDER_REVIEW',
  'ACCEPTED',
  'REJECTED',
  'FULFILLED'
);

CREATE TABLE "SupplierProfile" (
  "id" SERIAL NOT NULL,
  "userId" INTEGER NOT NULL,
  "fullName" TEXT NOT NULL,
  "businessName" TEXT,
  "phone" TEXT NOT NULL,
  "whatsapp" TEXT,
  "region" TEXT NOT NULL,
  "district" TEXT NOT NULL,
  "supplyTypes" TEXT[] NOT NULL,
  "otherSupplyType" TEXT,
  "additionalInfo" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SupplierProfile_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SupplyRequest" (
  "id" SERIAL NOT NULL,
  "supplierId" INTEGER NOT NULL,
  "material" TEXT NOT NULL,
  "quantity" DECIMAL(12,3) NOT NULL,
  "unit" TEXT NOT NULL,
  "supplyDate" TIMESTAMP(3) NOT NULL,
  "supplyLocation" TEXT NOT NULL,
  "offeredPrice" DECIMAL(12,2),
  "additionalNotes" TEXT,
  "status" "SupplyRequestStatus" NOT NULL DEFAULT 'PENDING',
  "procurementNotes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SupplyRequest_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "SupplierProfile_userId_key"
  ON "SupplierProfile"("userId");

CREATE UNIQUE INDEX "SupplierProfile_phone_key"
  ON "SupplierProfile"("phone");

CREATE INDEX "SupplierProfile_region_idx"
  ON "SupplierProfile"("region");

CREATE INDEX "SupplierProfile_district_idx"
  ON "SupplierProfile"("district");

CREATE INDEX "SupplyRequest_supplierId_idx"
  ON "SupplyRequest"("supplierId");

CREATE INDEX "SupplyRequest_status_idx"
  ON "SupplyRequest"("status");

CREATE INDEX "SupplyRequest_createdAt_idx"
  ON "SupplyRequest"("createdAt");

ALTER TABLE "SupplierProfile"
  ADD CONSTRAINT "SupplierProfile_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "SupplyRequest"
  ADD CONSTRAINT "SupplyRequest_supplierId_fkey"
  FOREIGN KEY ("supplierId") REFERENCES "SupplierProfile"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
