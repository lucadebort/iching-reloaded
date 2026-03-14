-- ============================================================
-- I Ching Oracle — Add avatar_url column to profiles
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT;
