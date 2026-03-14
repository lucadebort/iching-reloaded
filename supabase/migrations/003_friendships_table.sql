-- ============================================================
-- I Ching Oracle — Friendships table (symmetric pairs)
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- 1. Create friendships table (two rows per friendship for simpler queries)
CREATE TABLE IF NOT EXISTS friendships (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  friend_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (user_id, friend_id),
  CHECK (user_id != friend_id)
);

-- 2. Index for reverse lookups
CREATE INDEX IF NOT EXISTS idx_friendships_friend
  ON friendships(friend_id);

-- 3. Row Level Security
ALTER TABLE friendships ENABLE ROW LEVEL SECURITY;

-- Users can see their own friendships
CREATE POLICY "Users view own friendships"
  ON friendships FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- No direct INSERT/DELETE policies — friendships are managed atomically
-- by accept_friend_request() and remove_friendship() (SECURITY DEFINER).
