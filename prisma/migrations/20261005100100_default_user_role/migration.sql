-- Separate migration: a new enum value cannot be used in the transaction that adds it.
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'USER';
