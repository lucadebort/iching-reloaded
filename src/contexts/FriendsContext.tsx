/**
 * FriendsContext — Manages friends list, pending requests, and refresh logic
 */

import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useAuth } from './AuthContext';
import { FriendsService, type FriendWithProfile, type FriendRequest } from '../services/FriendsService';
import { logger } from '../utils/logger';

interface FriendsContextValue {
  friends: FriendWithProfile[];
  pendingRequests: FriendRequest[];
  sentRequests: FriendRequest[];
  pendingCount: number;
  isLoading: boolean;
  refresh: () => Promise<void>;
  acceptRequest: (requestId: string) => Promise<void>;
  declineRequest: (requestId: string) => Promise<void>;
  removeFriend: (friendId: string) => Promise<void>;
}

const FriendsContext = createContext<FriendsContextValue | undefined>(undefined);

export const useFriends = () => {
  const context = useContext(FriendsContext);
  if (!context) {
    throw new Error('useFriends must be used within FriendsProvider');
  }
  return context;
};

export const FriendsProvider = ({ children }: { children: ReactNode }) => {
  const { user, isAuthenticated } = useAuth();
  const [friends, setFriends] = useState<FriendWithProfile[]>([]);
  const [pendingRequests, setPendingRequests] = useState<FriendRequest[]>([]);
  const [sentRequests, setSentRequests] = useState<FriendRequest[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user?.supabaseId) return;

    setIsLoading(true);
    try {
      const [friendsData, pending, sent] = await Promise.all([
        FriendsService.getFriends(user.supabaseId),
        FriendsService.getPendingRequests(user.supabaseId),
        FriendsService.getSentRequests(user.supabaseId),
      ]);
      setFriends(friendsData);
      setPendingRequests(pending);
      setSentRequests(sent);
    } catch (err) {
      logger.error('Friends refresh failed:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user?.supabaseId]);

  const acceptRequest = useCallback(async (requestId: string) => {
    const success = await FriendsService.acceptRequest(requestId);
    if (success) {
      await refresh();
    }
  }, [refresh]);

  const declineRequest = useCallback(async (requestId: string) => {
    const success = await FriendsService.declineRequest(requestId);
    if (success) {
      setPendingRequests(prev => prev.filter(r => r.id !== requestId));
    }
  }, []);

  const removeFriend = useCallback(async (friendId: string) => {
    const success = await FriendsService.removeFriend(friendId);
    if (success) {
      setFriends(prev => prev.filter(f => f.id !== friendId));
    }
  }, []);

  // Fetch on mount and when auth changes
  useEffect(() => {
    if (isAuthenticated && user?.supabaseId) {
      refresh();
    } else {
      setFriends([]);
      setPendingRequests([]);
      setSentRequests([]);
    }
  }, [isAuthenticated, user?.supabaseId, refresh]);

  // Refresh on foreground
  useEffect(() => {
    const handleAppState = (state: AppStateStatus) => {
      if (state === 'active' && isAuthenticated && user?.supabaseId) {
        refresh();
      }
    };

    const sub = AppState.addEventListener('change', handleAppState);
    return () => sub.remove();
  }, [isAuthenticated, user?.supabaseId, refresh]);

  return (
    <FriendsContext.Provider
      value={{
        friends,
        pendingRequests,
        sentRequests,
        pendingCount: pendingRequests.length,
        isLoading,
        refresh,
        acceptRequest,
        declineRequest,
        removeFriend,
      }}
    >
      {children}
    </FriendsContext.Provider>
  );
};
