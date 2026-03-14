-- ============================================================
-- I Ching Oracle — Readings table + RLS
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- 1. Create readings table
CREATE TABLE IF NOT EXISTS readings (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  timestamp BIGINT NOT NULL,
  hexagram_number INTEGER NOT NULL,
  hexagram_name TEXT NOT NULL,
  hexagram_chinese TEXT NOT NULL,
  lines JSONB NOT NULL,
  changing_lines JSONB NOT NULL,
  future_hexagram INTEGER,
  method TEXT NOT NULL CHECK (method IN ('coin', 'yarrow')),
  judgment TEXT NOT NULL,
  notes TEXT,
  question TEXT,
  ai_interpretation TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Indexes
CREATE INDEX IF NOT EXISTS idx_readings_user ON readings(user_id);
CREATE INDEX IF NOT EXISTS idx_readings_timestamp ON readings(user_id, timestamp DESC);

-- 3. No auto-update trigger — the client sets updated_at explicitly
-- during sync to preserve last-write-wins conflict resolution.
-- A server-side trigger would overwrite the client's timestamp.

-- 4. Row Level Security
-- Note: The delete-account Edge Function uses the service role key,
-- which bypasses RLS by default.
ALTER TABLE readings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own readings"
  ON readings FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own readings"
  ON readings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own readings"
  ON readings FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users delete own readings"
  ON readings FOR DELETE
  USING (auth.uid() = user_id);
