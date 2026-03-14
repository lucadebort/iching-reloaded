/**
 * AuthContext - Enhanced Authentication with Apple + Email
 * Handles multiple sign-in methods, user state, and Supabase integration
 */

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import * as AppleAuthentication from 'expo-apple-authentication';
// import { GoogleSignin } from '@react-native-google-signin/google-signin'; // TODO: native build only
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { SyncService } from '../services/SyncService';
import { ProfileService } from '../services/ProfileService';
import { clearAllData } from '../lib/storage';
import { logger } from '../utils/logger';
import i18n from '../i18n/config';

// SecureStore keys (no @ prefix — SecureStore only allows alphanumeric, '.', '-', '_')
const AUTH_STORAGE_KEY = 'iching_auth_user';
const AUTH_METHOD_KEY = 'iching_auth_method';
// Legacy AsyncStorage keys for migration
const LEGACY_AUTH_STORAGE_KEY = '@iching_auth_user';
const LEGACY_AUTH_METHOD_KEY = '@iching_auth_method';

export interface User {
  id: string;
  email: string | null;
  fullName: string | null;
  provider: 'apple' | 'google' | 'email';
  createdAt: number;
  avatarUrl?: string | null;
  supabaseId?: string | null; // Supabase user ID for cloud sync
  username?: string | null;
}

// Configure Google Sign In — enabled in native builds only
// GoogleSignin.configure({
//   webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
//   iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
// });

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isCloudSyncEnabled: boolean;
  hasUsername: boolean;

  // Sign In Methods
  signInWithApple: () => Promise<boolean>;
  signInWithGoogle: () => Promise<boolean>;
  signInWithEmail: (email: string, password: string) => Promise<boolean>;
  signUpWithEmail: (email: string, password: string, fullName?: string) => Promise<boolean>;

  // Password Management
  sendPasswordResetEmail: (email: string) => Promise<boolean>;

  // Account Management
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<boolean>;
  updateProfile: (updates: Partial<Pick<User, 'fullName' | 'avatarUrl'>>) => Promise<boolean>;
  setUsername: (username: string) => Promise<{ success: boolean; error?: string }>;

  // Error handling
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check if cloud sync is available
  const isCloudSyncEnabled = isSupabaseConfigured() && !!user?.supabaseId;
  const hasUsername = !!user?.username;

  // Load persisted user on mount
  useEffect(() => {
    const loadUser = async () => {
      try {
        // Try SecureStore first, then migrate from legacy AsyncStorage (@ prefix keys)
        let storedUser = await SecureStore.getItemAsync(AUTH_STORAGE_KEY);
        if (!storedUser) {
          const legacy = await AsyncStorage.getItem(LEGACY_AUTH_STORAGE_KEY);
          if (legacy) {
            storedUser = legacy;
            await SecureStore.setItemAsync(AUTH_STORAGE_KEY, legacy);
            await AsyncStorage.removeItem(LEGACY_AUTH_STORAGE_KEY).catch(() => {});
            logger.info('Migrated user data to SecureStore');
          }
        }
        if (storedUser) {
          const parsed = JSON.parse(storedUser);
          setUser(parsed);
          logger.info('User loaded from storage');
        }
        
        // Check Supabase session if configured
        if (isSupabaseConfigured()) {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            const supabaseUser = session.user;
            setUser(prev => prev ? {
              ...prev,
              supabaseId: supabaseUser.id,
              email: supabaseUser.email || prev.email,
            } : null);
            // Fetch profile (username + display_name) non-blocking
            ProfileService.getMyProfile(supabaseUser.id).then(profile => {
              if (profile?.username || profile?.display_name) {
                setUser(prev => {
                  if (!prev) return null;
                  const updates: Partial<User> = {};
                  if (profile.username) updates.username = profile.username;
                  if (profile.display_name && !prev.fullName) updates.fullName = profile.display_name;
                  return Object.keys(updates).length ? { ...prev, ...updates } : prev;
                });
              }
            }).catch(() => {});
            // Start foreground sync for returning users
            SyncService.startForegroundSync(supabaseUser.id);
            SyncService.syncReadings(supabaseUser.id).catch(err => {
              logger.error('Startup sync failed:', err);
            });
          }
        }
      } catch (err) {
        logger.error('Failed to load user:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
    
    // Listen for Supabase auth changes
    if (isSupabaseConfigured()) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          logger.info('Supabase session detected');
        } else if (event === 'SIGNED_OUT') {
          logger.info('Supabase session ended');
        }
      });
      
      return () => {
        subscription.unsubscribe();
      };
    }
  }, []);

  const persistUser = async (userData: User) => {
    try {
      await SecureStore.setItemAsync(AUTH_STORAGE_KEY, JSON.stringify(userData));
    } catch (err) {
      logger.error('Failed to persist user:', err);
    }
  };

  const clearPersistedUser = async () => {
    try {
      await SecureStore.deleteItemAsync(AUTH_STORAGE_KEY);
      await SecureStore.deleteItemAsync(AUTH_METHOD_KEY);
      // Clean up legacy AsyncStorage entries (@ prefix keys)
      await AsyncStorage.removeItem(LEGACY_AUTH_STORAGE_KEY).catch(() => {});
      await AsyncStorage.removeItem(LEGACY_AUTH_METHOD_KEY).catch(() => {});
    } catch (err) {
      logger.error('Failed to clear user:', err);
    }
  };

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // ═══════════════════════════════════════════════════════════════════════════
  // APPLE SIGN IN
  // ═══════════════════════════════════════════════════════════════════════════
  const signInWithApple = async (): Promise<boolean> => {
    setError(null);
    setIsLoading(true);

    try {
      // Check availability
      const isAvailable = await AppleAuthentication.isAvailableAsync();
      if (!isAvailable) {
        throw new Error(i18n.t('errors.appleSignInUnavailable'));
      }

      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      // Create local user
      const newUser: User = {
        id: credential.user,
        email: credential.email,
        fullName: credential.fullName
          ? `${credential.fullName.givenName || ''} ${credential.fullName.familyName || ''}`.trim() || null
          : null,
        provider: 'apple',
        createdAt: Date.now(),
      };

      // Try to sign in to Supabase with Apple credential
      if (isSupabaseConfigured() && credential.identityToken) {
        try {
          const { data, error: supabaseError } = await supabase.auth.signInWithIdToken({
            provider: 'apple',
            token: credential.identityToken,
          });
          
          if (data?.user) {
            newUser.supabaseId = data.user.id;
            logger.success('Supabase Apple auth successful');

            // Apple only provides fullName on first sign-in.
            // Restore from Supabase auth metadata (set by updateProfile)
            // or from profiles table display_name (set by setUsername).
            if (!newUser.fullName && data.user.user_metadata?.full_name) {
              newUser.fullName = data.user.user_metadata.full_name;
            }

            // Restore username and display_name from server profile
            try {
              const profile = await ProfileService.getMyProfile(data.user.id);
              if (profile?.username) {
                newUser.username = profile.username;
              }
              if (profile?.display_name && !newUser.fullName) {
                newUser.fullName = profile.display_name;
              }
            } catch {
              // Non-fatal — username will be fetched later
            }

            // Trigger sync and start foreground sync
            SyncService.startForegroundSync(data.user.id);
            SyncService.syncReadings(data.user.id).catch(err => {
              logger.error('Initial sync failed:', err);
            });
          } else if (supabaseError) {
            logger.warn('Supabase Apple auth failed (continuing locally):', supabaseError.message);
          }
        } catch (supabaseErr) {
          logger.warn('Supabase Apple auth error (continuing locally):', supabaseErr);
        }
      }

      setUser(newUser);
      await persistUser(newUser);
      await SecureStore.setItemAsync(AUTH_METHOD_KEY, 'apple');
      logger.success('Apple Sign In successful');
      
      return true;
    } catch (err: any) {
      if (err.code === 'ERR_REQUEST_CANCELED') {
        logger.info('Apple Sign In cancelled by user');
        return false;
      }
      logger.error('Apple Sign In failed:', err);
      setError(err.message || i18n.t('errors.signInFailed'));
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // GOOGLE SIGN IN
  // ═══════════════════════════════════════════════════════════════════════════
  const signInWithGoogle = async (): Promise<boolean> => {
    setError(null);
    setIsLoading(true);

    try {
      if (Platform.OS !== 'android') return false;
      // GoogleSignin is only available in native Android builds
      const { GoogleSignin: GS } = require('@react-native-google-signin/google-signin');
      await GS.hasPlayServices();
      const response = await GS.signIn();

      const idToken = response.data?.idToken;
      if (!idToken) {
        throw new Error('No ID token received from Google');
      }

      // Create local user
      const newUser: User = {
        id: response.data?.user.id || '',
        email: response.data?.user.email || null,
        fullName: response.data?.user.name || null,
        provider: 'google',
        createdAt: Date.now(),
      };

      // Sign in to Supabase with Google ID token
      if (isSupabaseConfigured()) {
        try {
          const { data, error: supabaseError } = await supabase.auth.signInWithIdToken({
            provider: 'google',
            token: idToken,
          });

          if (data?.user) {
            newUser.supabaseId = data.user.id;
            newUser.id = data.user.id;
            logger.success('Supabase Google auth successful');

            // Restore profile data from server
            try {
              const profile = await ProfileService.getMyProfile(data.user.id);
              if (profile?.username) newUser.username = profile.username;
              if (profile?.display_name && !newUser.fullName) newUser.fullName = profile.display_name;
            } catch {
              // Non-fatal
            }

            // Trigger sync
            SyncService.startForegroundSync(data.user.id);
            SyncService.syncReadings(data.user.id).catch(err => {
              logger.error('Initial sync failed:', err);
            });
          } else if (supabaseError) {
            logger.warn('Supabase Google auth failed (continuing locally):', supabaseError.message);
          }
        } catch (supabaseErr) {
          logger.warn('Supabase Google auth error (continuing locally):', supabaseErr);
        }
      }

      setUser(newUser);
      await persistUser(newUser);
      await SecureStore.setItemAsync(AUTH_METHOD_KEY, 'google');
      logger.success('Google Sign In successful');

      return true;
    } catch (err: any) {
      if (err.code === 'SIGN_IN_CANCELLED') {
        logger.info('Google Sign In cancelled by user');
        return false;
      }
      logger.error('Google Sign In failed:', err);
      setError(err.message || i18n.t('errors.signInFailed'));
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // EMAIL SIGN IN
  // ═══════════════════════════════════════════════════════════════════════════
  const signInWithEmail = async (email: string, password: string): Promise<boolean> => {
    setError(null);
    setIsLoading(true);

    try {
      if (!isSupabaseConfigured()) {
        throw new Error(i18n.t('auth.emailRequiresCloud'));
      }

      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        throw new Error(getAuthErrorMessage(signInError.message));
      }

      if (!data.user) {
        throw new Error(i18n.t('auth.signInFailed'));
      }

      // Create local user from Supabase user
      const newUser: User = {
        id: data.user.id,
        email: data.user.email || email,
        fullName: data.user.user_metadata?.full_name || null,
        provider: 'email',
        createdAt: new Date(data.user.created_at).getTime(),
        supabaseId: data.user.id,
      };

      // Restore username from server profile
      try {
        const profile = await ProfileService.getMyProfile(data.user.id);
        if (profile?.username) {
          newUser.username = profile.username;
        }
        if (profile?.display_name && !newUser.fullName) {
          newUser.fullName = profile.display_name;
        }
      } catch {
        // Non-fatal
      }

      setUser(newUser);
      await persistUser(newUser);
      await SecureStore.setItemAsync(AUTH_METHOD_KEY, 'email');
      logger.success('Email Sign In successful');

      // Trigger sync and start foreground sync
      if (newUser.supabaseId) {
        SyncService.startForegroundSync(newUser.supabaseId);
        SyncService.syncReadings(newUser.supabaseId).catch(err => {
          logger.error('Initial sync failed:', err);
        });
      }

      return true;
    } catch (err: any) {
      logger.error('Email Sign In failed:', err);
      setError(err.message || i18n.t('errors.signInFailed'));
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // EMAIL SIGN UP
  // ═══════════════════════════════════════════════════════════════════════════
  const signUpWithEmail = async (
    email: string, 
    password: string, 
    fullName?: string
  ): Promise<boolean> => {
    setError(null);
    setIsLoading(true);

    try {
      if (!isSupabaseConfigured()) {
        throw new Error(i18n.t('auth.signUpRequiresCloud'));
      }

      // Client-side password complexity check
      const passwordError = validatePasswordComplexity(password);
      if (passwordError) {
        throw new Error(passwordError);
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName || null,
          },
        },
      });

      if (signUpError) {
        throw new Error(getAuthErrorMessage(signUpError.message));
      }

      if (!data.user) {
        throw new Error(i18n.t('auth.signUpFailed'));
      }

      // Check if email confirmation is required
      if (data.user.identities?.length === 0) {
        // Email already exists
        throw new Error(i18n.t('auth.emailAlreadyExists'));
      }

      // Create local user
      const newUser: User = {
        id: data.user.id,
        email: data.user.email || email,
        fullName: fullName || null,
        provider: 'email',
        createdAt: Date.now(),
        supabaseId: data.user.id,
      };

      setUser(newUser);
      await persistUser(newUser);
      await SecureStore.setItemAsync(AUTH_METHOD_KEY, 'email');
      logger.success('Email Sign Up successful');

      // Trigger sync and start foreground sync
      if (newUser.supabaseId) {
        SyncService.startForegroundSync(newUser.supabaseId);
        SyncService.syncReadings(newUser.supabaseId).catch(err => {
          logger.error('Initial sync failed:', err);
        });
      }

      return true;
    } catch (err: any) {
      logger.error('Email Sign Up failed:', err);
      setError(err.message || i18n.t('errors.signUpFailed'));
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // PASSWORD RESET
  // ═══════════════════════════════════════════════════════════════════════════
  const sendPasswordResetEmail = async (email: string): Promise<boolean> => {
    setError(null);
    setIsLoading(true);

    try {
      if (!isSupabaseConfigured()) {
        throw new Error(i18n.t('auth.resetRequiresCloud'));
      }

      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email);

      if (resetError) {
        throw new Error(getAuthErrorMessage(resetError.message));
      }

      logger.success('Password reset email sent');
      return true;
    } catch (err: any) {
      logger.error('Password reset failed:', err);
      setError(err.message || i18n.t('auth.resetFailed'));
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // PROFILE UPDATE
  // ═══════════════════════════════════════════════════════════════════════════
  const updateProfile = async (
    updates: Partial<Pick<User, 'fullName' | 'avatarUrl'>>
  ): Promise<boolean> => {
    if (!user) return false;

    try {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      await persistUser(updatedUser);

      // Sync to Supabase if connected
      if (isSupabaseConfigured() && user.supabaseId) {
        await supabase.auth.updateUser({
          data: {
            full_name: updates.fullName,
            avatar_url: updates.avatarUrl,
          },
        });
        // Also sync display_name to profiles table (for re-sign-in restoration)
        if (updates.fullName !== undefined) {
          supabase
            .from('profiles')
            .update({ display_name: updates.fullName || null, updated_at: new Date().toISOString() })
            .eq('id', user.supabaseId)
            .then(({ error: profileErr }) => {
              if (profileErr) logger.error('Profile display_name sync failed:', profileErr.message);
            });
        }
      }

      logger.success('Profile updated');
      return true;
    } catch (err: any) {
      logger.error('Profile update failed:', err);
      setError(err.message || i18n.t('errors.failedToUpdateProfile'));
      return false;
    }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // USERNAME
  // ═══════════════════════════════════════════════════════════════════════════
  const setUsername = async (username: string): Promise<{ success: boolean; error?: string }> => {
    let supabaseId = user?.supabaseId;

    // Try to recover Supabase session if supabaseId is missing
    if (!supabaseId && user && isSupabaseConfigured()) {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          supabaseId = session.user.id;
          const updatedUser = { ...user, supabaseId };
          setUser(updatedUser);
          await persistUser(updatedUser);
        }
      } catch {
        // Recovery failed
      }
    }

    if (!supabaseId) {
      return { success: false, error: i18n.t('errors.cloudConnectionUnavailable') };
    }

    const result = await ProfileService.upsertProfile(
      supabaseId,
      username,
      user!.fullName || undefined
    );

    if (result.success && user) {
      const updatedUser: User = { ...user, username };
      setUser(updatedUser);
      await persistUser(updatedUser);
      logger.success('Username set:', username);
    }

    return result;
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // SIGN OUT
  // ═══════════════════════════════════════════════════════════════════════════
  const signOut = async () => {
    setIsLoading(true);
    try {
      SyncService.stopForegroundSync();

      if (isSupabaseConfigured()) {
        await supabase.auth.signOut();
      }
    } catch (err) {
      logger.error('Sign out error (server):', err);
    } finally {
      // Always clear local state, even if server sign-out failed
      setUser(null);
      await clearPersistedUser();
      logger.info('User signed out');
      setIsLoading(false);
    }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // DELETE ACCOUNT
  // ═══════════════════════════════════════════════════════════════════════════
  const deleteAccount = async (): Promise<boolean> => {
    if (!user) return false;

    setIsLoading(true);
    try {
      SyncService.stopForegroundSync();

      // Delete from Supabase via Edge Function (GDPR-compliant)
      if (isSupabaseConfigured() && user.supabaseId) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.access_token) {
          try {
            const response = await supabase.functions.invoke('delete-account', {
              headers: { Authorization: `Bearer ${session.access_token}` },
            });
            if (response.error) {
              // Log but don't block — proceed with local cleanup + sign out
              logger.error('Edge Function error:', response.error.message);
            } else {
              logger.success('Supabase account deleted via Edge Function');
            }
          } catch (fnErr: any) {
            // Edge Function unreachable or timed out — still proceed with cleanup
            logger.error('Edge Function call failed:', fnErr.message);
          }
        }
        // Always sign out Supabase to kill the session (prevents rehydration)
        await supabase.auth.signOut();
      }

      // Clear persisted data BEFORE setting user null
      // (setUser(null) triggers re-renders that can unmount calling components)
      await clearPersistedUser();
      await clearAllData();
      setUser(null);

      logger.success('Account deleted — all data cleared');
      return true;
    } catch (err: any) {
      logger.error('Account deletion failed:', err);
      setError(err.message || i18n.t('errors.failedToDeleteAccount'));
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        isCloudSyncEnabled,
        hasUsername,
        signInWithApple,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        sendPasswordResetEmail,
        signOut,
        deleteAccount,
        updateProfile,
        setUsername,
        error,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Validate password complexity before sending to Supabase
 */
function validatePasswordComplexity(password: string): string | null {
  if (password.length < 8) return i18n.t('auth.passwordMinLength');
  if (!/[A-Z]/.test(password)) return i18n.t('auth.passwordUppercase');
  if (!/[0-9]/.test(password)) return i18n.t('auth.passwordNumber');
  return null;
}

/**
 * Convert Supabase auth errors to user-friendly messages
 */
function getAuthErrorMessage(message: string): string {
  const errorMap: Record<string, string> = {
    'Invalid login credentials': i18n.t('auth.invalidCredentials'),
    'Email not confirmed': i18n.t('auth.emailNotConfirmed'),
    'User already registered': i18n.t('auth.userAlreadyRegistered'),
    'Password should be at least 6 characters': i18n.t('auth.passwordTooShort'),
    'Unable to validate email address: invalid format': i18n.t('auth.invalidEmailFormat'),
    'For security purposes, you can only request this once every 60 seconds':
      i18n.t('auth.rateLimited'),
  };

  return errorMap[message] || i18n.t('auth.unexpectedError');
}
