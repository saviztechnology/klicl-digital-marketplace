
-- Create the original NotificationType enum.
-- QUOTE_RECEIVED is added by the next existing migration.
CREATE TYPE "NotificationType" AS ENUM (
    'ORDER_CONFIRMED',
    'ORDER_READY_FOR_PICKUP',
    'ORDER_PARTIALLY_FULFILLED',
    'ORDER_COMPLETED',
    'PAYMENT_RECEIVED',
    'GENERAL'
);

-- Create the original Notification table.
-- quoteId is added by the next existing migration.
CREATE TABLE "Notification" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER,
    "orderId" INTEGER,
    "type" "NotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- Create indexes.
CREATE INDEX "Notification_userId_idx"
ON "Notification"("userId");

CREATE INDEX "Notification_orderId_idx"
ON "Notification"("orderId");

CREATE INDEX "Notification_isRead_idx"
ON "Notification"("isRead");

CREATE INDEX "Notification_createdAt_idx"
ON "Notification"("createdAt");

-- Create foreign keys.
ALTER TABLE "Notification"
ADD CONSTRAINT "Notification_userId_fkey"
FOREIGN KEY ("userId")
REFERENCES "User"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;

ALTER TABLE "Notification"
ADD CONSTRAINT "Notification_orderId_fkey"
FOREIGN KEY ("orderId")
REFERENCES "Order"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;
