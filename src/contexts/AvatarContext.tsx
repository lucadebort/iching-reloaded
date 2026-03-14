import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { logger } from '../utils/logger';
import { ProfileService } from '../services/ProfileService';
import { useAuth } from './AuthContext';

const AVATAR_STORAGE_KEY = '@iching:user_avatar';

interface AvatarContextType {
  avatarUri: string | null;
  updateAvatar: (uri: string | null) => Promise<void>;
  isLoading: boolean;
}

const AvatarContext = createContext<AvatarContextType | undefined>(undefined);

export function AvatarProvider({ children }: { children: React.ReactNode }) {
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    loadAvatar();
  }, []);

  // On login, sync avatar from Supabase profile if local is empty
  // On logout, clear local avatar
  useEffect(() => {
    if (!isAuthenticated || !user?.supabaseId) {
      if (avatarUri) {
        setAvatarUri(null);
        AsyncStorage.removeItem(AVATAR_STORAGE_KEY).catch(() => {});
      }
      return;
    }

    ProfileService.getMyProfile(user.supabaseId).then(profile => {
      if (profile?.avatar_url) {
        // Refresh cache-busting timestamp on the stored URL
        const freshUrl = profile.avatar_url.replace(/[?&]t=\d+/, '') + `?t=${Date.now()}`;
        setAvatarUri(freshUrl);
        AsyncStorage.setItem(AVATAR_STORAGE_KEY, freshUrl).catch(() => {});
      }
    });
  }, [isAuthenticated, user?.supabaseId]);

  const loadAvatar = async () => {
    try {
      const saved = await AsyncStorage.getItem(AVATAR_STORAGE_KEY);
      setAvatarUri(saved);
    } catch (error) {
      logger.error('Failed to load avatar:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateAvatar = useCallback(async (uri: string | null) => {
    try {
      setAvatarUri(uri);
      if (uri) {
        await AsyncStorage.setItem(AVATAR_STORAGE_KEY, uri);
      } else {
        await AsyncStorage.removeItem(AVATAR_STORAGE_KEY);
      }

      // Upload to Supabase in background (for friends to see)
      // Keep local URI for the current user — don't replace with public URL
      if (user?.supabaseId) {
        if (uri) {
          ProfileService.uploadAvatar(user.supabaseId, uri).catch(err =>
            logger.error('Background avatar upload failed:', err)
          );
        } else {
          ProfileService.removeAvatar(user.supabaseId).catch(err =>
            logger.error('Background avatar remove failed:', err)
          );
        }
      }
    } catch (error) {
      logger.error('Failed to save avatar:', error);
    }
  }, [user?.supabaseId]);

  const contextValue = useMemo(() => ({
    avatarUri, updateAvatar, isLoading,
  }), [avatarUri, updateAvatar, isLoading]);

  return (
    <AvatarContext.Provider value={contextValue}>
      {children}
    </AvatarContext.Provider>
  );
}

export function useAvatar() {
  const context = useContext(AvatarContext);
  if (context === undefined) {
    throw new Error('useAvatar must be used within an AvatarProvider');
  }
  return context;
}
