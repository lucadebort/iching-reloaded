-- ============================================================
-- I Ching Oracle — Profiles table (social feature)
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- 1. Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE,
  display_name TEXT,
  last_hexagram_number INTEGER CHECK (last_hexagram_number BETWEEN 1 AND 64),
  last_hexagram_name TEXT,
  last_hexagram_chinese TEXT,
  last_hexagram_symbol TEXT,
  last_reading_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Case-insensitive unique index on username
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_username_lower
  ON profiles(lower(username));

-- 3. Trigram index for ILIKE search on username
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX IF NOT EXISTS idx_profiles_username_trgm
  ON profiles USING gin (username gin_trgm_ops);

-- 4. Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Authenticated users can see all profiles (needed for friend search)
CREATE POLICY "Authenticated users can view profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

-- Users can only insert their own profile
CREATE POLICY "Users insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = id);

-- Users can only update their own profile
CREATE POLICY "Users update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id);

-- Users can only delete their own profile
CREATE POLICY "Users delete own profile"
  ON profiles FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = id);
