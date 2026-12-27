-- Allow integer IDs from the authenticated-user system to be stored as text.
-- Existing UUID owner values are preserved unchanged during this conversion.
ALTER TABLE "task"
ALTER COLUMN "user_id" TYPE TEXT USING "user_id"::TEXT;

ALTER TABLE "task"
ADD COLUMN "status" TEXT NOT NULL DEFAULT 'pending';
