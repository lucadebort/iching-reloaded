-- ============================================================
-- I Ching Oracle — accept_friend_request() + remove_friendship()
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- Atomically accepts a friend request:
-- 1. Verifies the caller is the recipient
-- 2. Updates request status to 'accepted'
-- 3. Creates symmetric friendship pair
-- Uses SECURITY DEFINER to bypass RLS for friendship INSERT.

CREATE OR REPLACE FUNCTION accept_friend_request(request_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_from UUID;
  v_to UUID;
  v_status TEXT;
  v_uid UUID;
BEGIN
  v_uid := (SELECT auth.uid());
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Fetch and lock the request
  SELECT from_user_id, to_user_id, status
  INTO v_from, v_to, v_status
  FROM friend_requests
  WHERE id = request_id
  FOR UPDATE;

  -- Request must exist
  IF v_from IS NULL THEN
    RAISE EXCEPTION 'Friend request not found';
  END IF;

  -- Caller must be the recipient
  IF v_to != v_uid THEN
    RAISE EXCEPTION 'Only the recipient can accept a friend request';
  END IF;

  -- Request must be pending
  IF v_status != 'pending' THEN
    RAISE EXCEPTION 'Friend request is not pending (status: %)', v_status;
  END IF;

  -- Update request status
  UPDATE friend_requests
  SET status = 'accepted', updated_at = now()
  WHERE id = request_id;

  -- Create symmetric friendship pair
  INSERT INTO friendships (user_id, friend_id)
  VALUES (v_from, v_to), (v_to, v_from)
  ON CONFLICT DO NOTHING;

  RETURN TRUE;
END;
$$;

-- Atomically removes both sides of a friendship.
-- Uses SECURITY DEFINER to delete the reverse row (owned by the other user).

CREATE OR REPLACE FUNCTION remove_friendship(p_friend_id UUID)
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

  DELETE FROM friendships
  WHERE (user_id = v_uid AND friend_id = p_friend_id)
     OR (user_id = p_friend_id AND friend_id = v_uid);
END;
$$;
