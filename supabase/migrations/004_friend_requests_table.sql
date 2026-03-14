-- ============================================================
-- I Ching Oracle — Friend requests table
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- 1. Create friend_requests table
CREATE TABLE IF NOT EXISTS friend_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  to_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (from_user_id, to_user_id),
  CHECK (from_user_id != to_user_id)
);

-- 2. Indexes
CREATE INDEX IF NOT EXISTS idx_friend_requests_to
  ON friend_requests(to_user_id, status);
CREATE INDEX IF NOT EXISTS idx_friend_requests_from
  ON friend_requests(from_user_id, status);

-- 3. Prevent duplicate pending requests between the same pair (either direction)
CREATE UNIQUE INDEX IF NOT EXISTS idx_friend_requests_pair_pending
  ON friend_requests (LEAST(from_user_id, to_user_id), GREATEST(from_user_id, to_user_id))
  WHERE status = 'pending';

-- 4. Row Level Security
ALTER TABLE friend_requests ENABLE ROW LEVEL SECURITY;

-- Both sender and recipient can view the request
CREATE POLICY "Users view own friend requests"
  ON friend_requests FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = from_user_id OR (SELECT auth.uid()) = to_user_id);

-- Only sender can create a request
CREATE POLICY "Users send friend requests"
  ON friend_requests FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = from_user_id);

-- Only recipient can update status (accept/decline)
CREATE POLICY "Recipients update friend requests"
  ON friend_requests FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = to_user_id);

-- Both parties can delete a request (cancel or cleanup)
CREATE POLICY "Users delete own friend requests"
  ON friend_requests FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = from_user_id OR (SELECT auth.uid()) = to_user_id);
