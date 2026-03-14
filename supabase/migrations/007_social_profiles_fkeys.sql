-- ============================================================
-- I Ching Oracle — Add FK relationships to profiles table
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================
-- The friendships and friend_requests tables reference auth.users(id),
-- but PostgREST needs explicit FK constraints to profiles(id)
-- to enable joined queries (e.g. fetching friend profiles).

-- friendships → profiles (for friend profile lookup)
ALTER TABLE friendships
  ADD CONSTRAINT friendships_friend_id_profiles_fkey
  FOREIGN KEY (friend_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- friendships → profiles (for user profile lookup)
ALTER TABLE friendships
  ADD CONSTRAINT friendships_user_id_profiles_fkey
  FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- friend_requests → profiles (for sender profile lookup)
ALTER TABLE friend_requests
  ADD CONSTRAINT friend_requests_from_user_id_profiles_fkey
  FOREIGN KEY (from_user_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- friend_requests → profiles (for recipient profile lookup)
ALTER TABLE friend_requests
  ADD CONSTRAINT friend_requests_to_user_id_profiles_fkey
  FOREIGN KEY (to_user_id) REFERENCES profiles(id) ON DELETE CASCADE;
