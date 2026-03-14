-- ============================================================
-- I Ching Oracle — update_last_hexagram() RPC
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- Updates the caller's profile with their latest hexagram snapshot.
-- Called by the client after saving a reading.
-- Creates the profile row if it doesn't exist yet (upsert).

CREATE OR REPLACE FUNCTION update_last_hexagram(
  p_number INTEGER,
  p_name TEXT,
  p_chinese TEXT,
  p_symbol TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
BEGIN
  v_uid := (SELECT auth.uid());
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  INSERT INTO profiles (id, last_hexagram_number, last_hexagram_name, last_hexagram_chinese, last_hexagram_symbol, last_reading_at, updated_at)
  VALUES (v_uid, p_number, p_name, p_chinese, p_symbol, now(), now())
  ON CONFLICT (id) DO UPDATE SET
    last_hexagram_number = EXCLUDED.last_hexagram_number,
    last_hexagram_name = EXCLUDED.last_hexagram_name,
    last_hexagram_chinese = EXCLUDED.last_hexagram_chinese,
    last_hexagram_symbol = EXCLUDED.last_hexagram_symbol,
    last_reading_at = EXCLUDED.last_reading_at,
    updated_at = EXCLUDED.updated_at;
END;
$$;
