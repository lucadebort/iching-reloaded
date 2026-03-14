/**
 * FriendsService — Supabase friendship management
 */

import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { logger } from '../utils/logger';
import i18n from '../i18n';
import type { Profile } from './ProfileService';

export interface FriendWithProfile extends Profile {
  friendship_created_at: string;
}

export interface FriendRequest {
  id: string;
  from_user_id: string;
  to_user_id: string;
  status: 'pending' | 'accepted' | 'declined';
  created_at: string;
  // Joined profile of the other user
  from_profile?: Pick<Profile, 'username' | 'display_name'>;
  to_profile?: Pick<Profile, 'username' | 'display_name'>;
}

export const FriendsService = {
  /**
   * Get all friends with their profiles, ordered by last reading
   */
  async getFriends(userId: string): Promise<FriendWithProfile[]> {
    if (!isSupabaseConfigured()) return [];

    const { data, error } = await supabase
      .from('friendships')
      .select(`
        friend_id,
        created_at,
        profiles!friendships_friend_id_profiles_fkey (
          id, username, display_name,
          last_hexagram_number, last_hexagram_name,
          last_hexagram_chinese, last_hexagram_symbol,
          last_reading_at
        )
      `)
      .eq('user_id', userId);

    if (error) {
      logger.error('Failed to fetch friends:', error.message);
      return [];
    }

    if (!data) return [];

    return data
      .filter((row: any) => row.profiles)
      .map((row: any) => ({
        ...row.profiles,
        friendship_created_at: row.created_at,
      }))
      .sort((a: any, b: any) => {
        // Sort by last reading (most recent first), nulls last
        if (!a.last_reading_at && !b.last_reading_at) return 0;
        if (!a.last_reading_at) return 1;
        if (!b.last_reading_at) return -1;
        return new Date(b.last_reading_at).getTime() - new Date(a.last_reading_at).getTime();
      });
  },

  /**
   * Get pending friend requests received by the user
   */
  async getPendingRequests(userId: string): Promise<FriendRequest[]> {
    if (!isSupabaseConfigured()) return [];

    const { data, error } = await supabase
      .from('friend_requests')
      .select(`
        id, from_user_id, to_user_id, status, created_at,
        from_profile:profiles!friend_requests_from_user_id_profiles_fkey (
          username, display_name
        )
      `)
      .eq('to_user_id', userId)
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    if (error) {
      logger.error('Failed to fetch pending requests:', error.message);
      return [];
    }

    return (data || []) as unknown as FriendRequest[];
  },

  /**
   * Get sent friend requests (to show "Awaiting" state in search)
   */
  async getSentRequests(userId: string): Promise<FriendRequest[]> {
    if (!isSupabaseConfigured()) return [];

    const { data, error } = await supabase
      .from('friend_requests')
      .select('id, from_user_id, to_user_id, status, created_at')
      .eq('from_user_id', userId)
      .eq('status', 'pending');

    if (error) {
      logger.error('Failed to fetch sent requests:', error.message);
      return [];
    }

    return (data || []) as FriendRequest[];
  },

  /**
   * Send a friend request
   */
  async sendRequest(toUserId: string): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured()) return { success: false, error: i18n.t('errors.notConnected') };

    const { error } = await supabase
      .from('friend_requests')
      .insert({ from_user_id: (await supabase.auth.getUser()).data.user?.id, to_user_id: toUserId });

    if (error) {
      if (error.code === '23505') {
        return { success: false, error: i18n.t('errors.requestAlreadySent') };
      }
      logger.error('Failed to send friend request:', error.message);
      return { success: false, error: i18n.t('errors.failedToSendRequest') };
    }

    return { success: true };
  },

  /**
   * Accept a friend request (calls DB function)
   */
  async acceptRequest(requestId: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return false;

    const { error } = await supabase.rpc('accept_friend_request', {
      request_id: requestId,
    });

    if (error) {
      logger.error('Failed to accept friend request:', error.message);
      return false;
    }

    return true;
  },

  /**
   * Decline a friend request
   */
  async declineRequest(requestId: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return false;

    const { error } = await supabase
      .from('friend_requests')
      .update({ status: 'declined', updated_at: new Date().toISOString() })
      .eq('id', requestId);

    if (error) {
      logger.error('Failed to decline friend request:', error.message);
      return false;
    }

    return true;
  },

  /**
   * Remove a friend (calls DB function for symmetric delete)
   */
  async removeFriend(friendId: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return false;

    const { error } = await supabase.rpc('remove_friendship', {
      p_friend_id: friendId,
    });

    if (error) {
      logger.error('Failed to remove friend:', error.message);
      return false;
    }

    return true;
  },
};
