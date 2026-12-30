ALTER TYPE "NotificationType" ADD VALUE 'QUOTE_RECEIVED';

ALTER TABLE "Notification"
ADD COLUMN "quoteId" TEXT;

CREATE INDEX "Notification_quoteId_idx"
ON "Notification"("quoteId");

ALTER TABLE "Notification"
ADD CONSTRAINT "Notification_quoteId_fkey"
FOREIGN KEY ("quoteId")
REFERENCES "Quote"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;