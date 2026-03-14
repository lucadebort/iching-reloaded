/**
 * UsernameSearch — Debounced username search with send-request action
 */

import React, { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useFriends } from '../../contexts/FriendsContext';
import { ProfileService, type Profile } from '../../services/ProfileService';
import { FriendsService } from '../../services/FriendsService';
import { haptics } from '../../design/haptics';

interface UsernameSearchProps {
  onRequestSent?: () => void;
  initialQuery?: string;
}

type ResultStatus = 'self' | 'friend' | 'pending_sent' | 'pending_received' | 'connect';

export function UsernameSearch({ onRequestSent, initialQuery }: UsernameSearchProps) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const { user } = useAuth();
  const { friends, sentRequests, pendingRequests, refresh } = useFriends();
  const [query, setQuery] = useState(initialQuery || '');
  const [results, setResults] = useState<Profile[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [sendingTo, setSendingTo] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const styles = useMemo(() => createStyles(theme), [theme]);

  // Auto-search if opened via invite deep link
  useEffect(() => {
    if (initialQuery) {
      handleSearch(initialQuery);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const getResultStatus = useCallback((profileId: string): ResultStatus => {
    if (profileId === user?.supabaseId) return 'self';
    if (friends.some(f => f.id === profileId)) return 'friend';
    if (sentRequests.some(r => r.to_user_id === profileId)) return 'pending_sent';
    if (pendingRequests.some(r => r.from_user_id === profileId)) return 'pending_received';
    return 'connect';
  }, [user?.supabaseId, friends, sentRequests, pendingRequests]);

  const handleSearch = useCallback((text: string) => {
    setQuery(text);
    const trimmed = text.replace(/^@/, '').trim();

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (trimmed.length < 2) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    debounceRef.current = setTimeout(async () => {
      const data = await ProfileService.searchByUsername(trimmed, 15);
      setResults(data);
      setIsSearching(false);
    }, 300);
  }, []);

  const handleConnect = useCallback(async (profileId: string) => {
    setSendingTo(profileId);
    haptics.selection();

    const result = await FriendsService.sendRequest(profileId);
    if (result.success) {
      haptics.success();
      await refresh();
      onRequestSent?.();
    } else {
      haptics.error();
    }

    setSendingTo(null);
  }, [refresh, onRequestSent]);

  const renderResult = useCallback(({ item }: { item: Profile }) => {
    const status = getResultStatus(item.id);

    return (
      <View style={styles.resultRow}>
        <View style={styles.resultInfo}>
          <Text style={styles.resultUsername}>@{item.username}</Text>
          {item.display_name && (
            <Text style={styles.resultDisplayName}>{item.display_name}</Text>
          )}
        </View>
        {status === 'self' ? (
          <Text style={styles.statusText}>{t('profile.friendsResultYou')}</Text>
        ) : status === 'friend' ? (
          <Text style={styles.statusTextGold}>{t('profile.friendsResultSoulFriend')}</Text>
        ) : status === 'pending_sent' ? (
          <Text style={styles.statusText}>{t('profile.friendsResultAwaiting')}</Text>
        ) : status === 'pending_received' ? (
          <Text style={styles.statusTextGold}>{t('profile.friendsResultAwaitsYou')}</Text>
        ) : (
          <TouchableOpacity
            style={styles.connectButton}
            onPress={() => handleConnect(item.id)}
            disabled={sendingTo === item.id}
            activeOpacity={0.8}
          >
            {sendingTo === item.id ? (
              <ActivityIndicator size="small" color={theme.colors.background} />
            ) : (
              <Text style={styles.connectButtonText}>{t('profile.friendsResultConnect')}</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    );
  }, [getResultStatus, handleConnect, sendingTo, styles, theme]);

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <Text style={styles.inputPrefix}>@</Text>
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={handleSearch}
          placeholder={t('profile.friendsSearchInput')}
          placeholderTextColor={theme.colors.textTertiary}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />
        {isSearching && (
          <ActivityIndicator size="small" color={theme.colors.textTertiary} />
        )}
      </View>

      {results.length > 0 && (
        <FlatList
          data={results}
          keyExtractor={item => item.id}
          renderItem={renderResult}
          style={styles.resultsList}
          keyboardShouldPersistTaps="handled"
        />
      )}

      {query.replace(/^@/, '').trim().length >= 2 && !isSearching && results.length === 0 && (
        <Text style={styles.emptyText}>{t('profile.friendsNoResults')}</Text>
      )}
    </View>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.medium,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingHorizontal: theme.spacing.default,
      height: 48,
    },
    inputPrefix: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyL,
      color: theme.colors.textTertiary,
      marginRight: 2,
    },
    input: {
      flex: 1,
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textPrimary,
      paddingVertical: 0,
    },
    resultsList: {
      marginTop: theme.spacing.compact,
    },
    resultRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: theme.spacing.default,
      paddingHorizontal: theme.spacing.compact,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.colors.border,
    },
    resultInfo: {
      flex: 1,
      marginRight: theme.spacing.default,
    },
    resultUsername: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textPrimary,
      fontWeight: theme.typography.fontWeight.medium,
    },
    resultDisplayName: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textTertiary,
      marginTop: 2,
    },
    statusText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textTertiary,

    },
    statusTextGold: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.goldPrimary,

    },
    connectButton: {
      backgroundColor: theme.colors.goldPrimary,
      paddingHorizontal: theme.spacing.default,
      paddingVertical: theme.spacing.compact,
      borderRadius: theme.radius.small,
      minWidth: 80,
      alignItems: 'center',
    },
    connectButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      fontWeight: theme.typography.fontWeight.semibold,
      color: theme.colors.background,
    },
    emptyText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textTertiary,
      textAlign: 'center',
      marginTop: theme.spacing.spacious,
    },
  });
