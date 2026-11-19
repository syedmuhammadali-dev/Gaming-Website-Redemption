-- Add unsubscribe tokens to existing newsletter subscribers.
ALTER TABLE "NewsletterSubscriber" ADD COLUMN "unsubscribeToken" TEXT NOT NULL DEFAULT md5(random()::text || clock_timestamp()::text);

-- CreateIndex
CREATE UNIQUE INDEX "NewsletterSubscriber_unsubscribeToken_key" ON "NewsletterSubscriber"("unsubscribeToken");
