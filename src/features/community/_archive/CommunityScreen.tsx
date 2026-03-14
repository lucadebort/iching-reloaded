/**
 * CommunityScreen — Switcher between "Soul Friends" and "Collective"
 */

import React, { useCallback, useMemo, useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated,
  SectionList, TextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackNavigationProp } from '../../types/navigation';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useFriends } from '../../contexts/FriendsContext';
import type { FriendWithProfile } from '../../services/FriendsService';
import { ProfileButton } from '../../components/navigation/ProfileButton';
import { ScreenContainer } from '../../components/ui/ScreenContainer';
import { SwipeableTabView } from '../../components/navigation/SwipeableTabView';
import { EmptyState } from '../../components/ui/EmptyState';
import { FriendCard } from '../../components/community/FriendCard';
import { FriendRequestCard } from '../../components/community/FriendRequestCard';
import { FriendsListSkeleton } from '../../components/ui/Skeleton';
import { MysticalGlobe } from '../../components/wisdom/MysticalGlobe';
import { haptics } from '../../design/haptics';
import { generateDeterministicStats } from './pulseInsightGenerator';

type Tab = 'friends' | 'unconscious';
type SyncState = 'idle' | 'syncing' | 'synced';

export interface InsightStats {
  activeSouls: number;
  popularTopic: string;
  trigramDistribution: Array<{ name: string; symbol: string; percentage: number; isYang?: boolean }>;
  yinYangRatio: number;
  fieldVibration: number;
  dominantTrigram?: { name: string; symbol: string; percentage: number; isYang?: boolean };
  timestamp?: Date;
}

const generateStats = (): InsightStats => generateDeterministicStats(new Date());

export default function CommunityScreen() {
  const navigation = useNavigation<RootStackNavigationProp>();
  const { theme: dynamicTheme } = useTheme();
  const { isAuthenticated, hasUsername } = useAuth();
  const { friends, pendingRequests, isLoading, refresh, acceptRequest, declineRequest } = useFriends();
  const styles = useMemo(() => createStyles(dynamicTheme), [dynamicTheme]);

  // Always default to Soul Friends
  const [activeTab, setActiveTab] = useState<Tab>('friends');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchInputRef = useRef<TextInput>(null);
  const searchBarWidth = useRef(new Animated.Value(0)).current;

  // Collective tab state
  const [syncState, setSyncState] = useState<SyncState>('idle');
  const [activeSouls, setActiveSouls] = useState(8);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const [stats, setStats] = useState<InsightStats>(generateStats());
  const dotOpacity1 = useRef(new Animated.Value(1)).current;
  const dotOpacity2 = useRef(new Animated.Value(0.3)).current;
  const dotOpacity3 = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    if (syncState === 'syncing') {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(dotOpacity1, { toValue: 1, duration: 400, useNativeDriver: true }),
            Animated.timing(dotOpacity2, { toValue: 0.3, duration: 400, useNativeDriver: true }),
            Animated.timing(dotOpacity3, { toValue: 0.3, duration: 400, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(dotOpacity1, { toValue: 0.3, duration: 400, useNativeDriver: true }),
            Animated.timing(dotOpacity2, { toValue: 1, duration: 400, useNativeDriver: true }),
            Animated.timing(dotOpacity3, { toValue: 0.3, duration: 400, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(dotOpacity1, { toValue: 0.3, duration: 400, useNativeDriver: true }),
            Animated.timing(dotOpacity2, { toValue: 0.3, duration: 400, useNativeDriver: true }),
            Animated.timing(dotOpacity3, { toValue: 1, duration: 400, useNativeDriver: true }),
          ]),
        ])
      );
      animation.start();
      return () => animation.stop();
    }
  }, [syncState, dotOpacity1, dotOpacity2, dotOpacity3]);

  const handleSync = () => {
    if (syncState === 'syncing') return;
    haptics.medium();
    setSyncState('syncing');
    setActiveSouls(100);

    const hapticTimeouts: ReturnType<typeof setTimeout>[] = [];
    [300, 650, 1100, 1350, 1800, 2100, 2600, 2950, 3200].forEach(ms => {
      hapticTimeouts.push(setTimeout(() => haptics.selection(), ms));
    });

    const syncTimeout = setTimeout(() => {
      setSyncState('synced');
      setLastSyncTime(new Date());
      setStats(generateStats());
      haptics.success();
    }, 3600);

    return () => {
      clearTimeout(syncTimeout);
      hapticTimeouts.forEach(clearTimeout);
    };
  };

  const getRelativeTime = (date: Date) => {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return 'a few seconds ago';
    if (seconds < 120) return 'a minute ago';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
    if (seconds < 7200) return 'an hour ago';
    return `${Math.floor(seconds / 3600)} hours ago`;
  };

  const handleAddFriend = () => {
    haptics.selection();
    navigation.navigate('AddFriend');
  };

  const handleFriendPress = useCallback((friend: FriendWithProfile) => {
    haptics.selection();
    navigation.navigate('FriendAffinity', {
      friendId: friend.id,
      friendUsername: friend.username,
      friendDisplayName: friend.display_name,
      friendHexagramNumber: friend.last_hexagram_number,
      friendHexagramName: friend.last_hexagram_name,
      friendHexagramChinese: friend.last_hexagram_chinese,
      friendHexagramSymbol: friend.last_hexagram_symbol,
    });
  }, [navigation]);

  const handleOpenSearch = useCallback(() => {
    haptics.selection();
    setIsSearchOpen(true);
    Animated.timing(searchBarWidth, {
      toValue: 1,
      duration: 250,
      useNativeDriver: false,
    }).start(() => {
      searchInputRef.current?.focus();
    });
  }, [searchBarWidth]);

  const handleCloseSearch = useCallback(() => {
    searchInputRef.current?.blur();
    Animated.timing(searchBarWidth, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start(() => {
      setIsSearchOpen(false);
      setSearchQuery('');
    });
  }, [searchBarWidth]);

  // ═══════════════════════════════════════════════════════════════════
  // Alphabetical sections for SectionList
  // ═══════════════════════════════════════════════════════════════════
  const sections = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = friends.filter(f => {
      if (!query) return true;
      const name = (f.display_name || f.username || '').toLowerCase();
      const user = (f.username || '').toLowerCase();
      return name.includes(query) || user.includes(query);
    });

    // Sort alphabetically by display_name (fallback username)
    filtered.sort((a, b) => {
      const nameA = (a.display_name || a.username || '#').toLowerCase();
      const nameB = (b.display_name || b.username || '#').toLowerCase();
      return nameA.localeCompare(nameB);
    });

    // Group by first letter
    const grouped = new Map<string, FriendWithProfile[]>();
    filtered.forEach(f => {
      const label = (f.display_name || f.username || '#')[0].toUpperCase();
      const key = /[A-Z]/.test(label) ? label : '#';
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key)!.push(f);
    });

    return Array.from(grouped.entries())
      .sort(([a], [b]) => {
        if (a === '#') return 1;
        if (b === '#') return -1;
        return a.localeCompare(b);
      })
      .map(([title, data]) => ({ title, data }));
  }, [friends, searchQuery]);

  // ═══════════════════════════════════════════════════════════════════
  // Soul Friends tab content
  // ═══════════════════════════════════════════════════════════════════
  const renderFriendsTab = () => {
    if (!isAuthenticated) {
      return (
        <View style={styles.emptyContainer}>
          <EmptyState
            title="Sign in to find fellow seekers"
            subtitle="Connect with others who walk the path of the Oracle"
            actionLabel="Sign In"
            onAction={() => navigation.navigate('SignIn')}
          />
        </View>
      );
    }

    if (!hasUsername) {
      return (
        <View style={styles.emptyContainer}>
          <EmptyState
            title="Choose your name to begin connecting"
            subtitle="A name among the seekers is how others will find you"
            actionLabel="Choose Your Name"
            onAction={() => navigation.navigate('UsernameSetup')}
          />
        </View>
      );
    }

    if (isLoading && friends.length === 0 && pendingRequests.length === 0) {
      return <FriendsListSkeleton />;
    }

    if (friends.length === 0 && pendingRequests.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <EmptyState
            title="The path begins alone"
            subtitle="Search for fellow seekers or share an invite to connect"
            actionLabel="Find Seekers"
            onAction={handleAddFriend}
          />
        </View>
      );
    }

    return (
      <View style={{ flex: 1 }}>
        {/* Fixed header row — does not scroll */}
        <View style={styles.friendsHeaderRow}>
          {!isSearchOpen && (
            <Text style={styles.friendsHeaderTitle}>You are connected with:</Text>
          )}
          {isSearchOpen && (
            <Animated.View style={[
              styles.searchBarAnimated,
              { flex: searchBarWidth.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }) },
            ]}>
              <Ionicons name="search" size={18} color={dynamicTheme.colors.textTertiary} style={styles.searchIconInline} />
              <TextInput
                ref={searchInputRef}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search your souls"
                placeholderTextColor={dynamicTheme.colors.textTertiary}
                style={styles.searchInput}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="search"
              />
            </Animated.View>
          )}
          <TouchableOpacity
            onPress={isSearchOpen ? handleCloseSearch : handleOpenSearch}
            style={styles.searchToggleButton}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons
              name={isSearchOpen ? 'close' : 'search'}
              size={20}
              color={dynamicTheme.colors.textSecondary}
            />
          </TouchableOpacity>
        </View>

        <SectionList
          sections={sections}
          keyExtractor={item => item.id}
          stickySectionHeadersEnabled
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshing={isLoading}
          onRefresh={refresh}
          ListHeaderComponent={
            pendingRequests.length > 0 ? (
              <View style={styles.requestsSection}>
                {pendingRequests.map(req => (
                  <FriendRequestCard
                    key={req.id}
                    requestId={req.id}
                    username={(req.from_profile as any)?.username || null}
                    displayName={(req.from_profile as any)?.display_name || null}
                    onAccept={acceptRequest}
                    onDecline={declineRequest}
                  />
                ))}
              </View>
            ) : null
          }
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionHeaderText}>{section.title}</Text>
              <View style={styles.sectionLine} />
            </View>
          )}
          renderItem={({ item }) => (
            <FriendCard
              username={item.username}
              displayName={item.display_name}
              avatarUrl={item.avatar_url}
              hexagramNumber={item.last_hexagram_number}
              hexagramName={item.last_hexagram_name}
              hexagramChinese={item.last_hexagram_chinese}
              hexagramSymbol={item.last_hexagram_symbol}
              lastReadingAt={item.last_reading_at}
              onPress={() => handleFriendPress(item)}
            />
          )}
          ListEmptyComponent={
            searchQuery.trim() ? (
              <View style={styles.emptySearchContainer}>
                <Text style={styles.emptySearchText}>No seekers match "{searchQuery}"</Text>
              </View>
            ) : null
          }
        />
        {/* FAB */}
        <TouchableOpacity
          style={styles.fab}
          onPress={handleAddFriend}
          activeOpacity={0.8}
          accessibilityLabel="Find fellow seekers"
          accessibilityRole="button"
        >
          <Text style={styles.fabIcon}>+</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // ═══════════════════════════════════════════════════════════════════
  // Collective tab content
  // ═══════════════════════════════════════════════════════════════════
  const renderUnconsciousTab = () => (
    <>
      <Text style={styles.description}>
        See what energies are moving through the I Ching community right now.
      </Text>

      <View style={styles.globeContent}>
        <MysticalGlobe activeSouls={activeSouls} mode={syncState} />
      </View>

      <View style={styles.bottomSection}>
        {syncState === 'idle' && (
          <>
            <View style={{ flex: 1 }} />
            <TouchableOpacity style={styles.syncButton} onPress={handleSync} activeOpacity={0.8}>
              <Text style={styles.syncButtonText} numberOfLines={1} adjustsFontSizeToFit>SYNC WITH THE WORLD</Text>
            </TouchableOpacity>
            <Text style={styles.lastUpdated}> </Text>
          </>
        )}
        {syncState === 'syncing' && (
          <>
            <View style={{ flex: 1 }} />
            <View style={styles.syncButton}>
              <View style={styles.loadingTextContainer}>
                <Text style={styles.loadingButtonText}>Syncing</Text>
                <View style={styles.dotsContainer}>
                  <Animated.Text style={[styles.loadingDot, { opacity: dotOpacity1 }]}>.</Animated.Text>
                  <Animated.Text style={[styles.loadingDot, { opacity: dotOpacity2 }]}>.</Animated.Text>
                  <Animated.Text style={[styles.loadingDot, { opacity: dotOpacity3 }]}>.</Animated.Text>
                </View>
              </View>
            </View>
            <Text style={styles.syncingStatus}>Reading the collective energy</Text>
          </>
        )}
        {syncState === 'synced' && (
          <>
            <View style={{ flex: 1 }} />
            <View style={styles.previewStats}>
              <View style={styles.previewStat}>
                <Text style={styles.previewLabel}>The Collective</Text>
                <Text style={styles.previewValue}>{stats.activeSouls}</Text>
              </View>
              <View style={styles.previewStat}>
                <Text style={styles.previewLabel}>Common Theme</Text>
                <Text style={styles.previewValue}>{stats.popularTopic}</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.statsButton}
              onPress={() => {
                haptics.selection();
                (navigation as any).navigate('Pulse', { stats });
              }}
              activeOpacity={0.7}
            >
              <Text style={styles.statsButtonText}>SEE INSIGHTS</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.syncButton} onPress={handleSync} activeOpacity={0.8}>
              <Text style={styles.syncButtonText} numberOfLines={1} adjustsFontSizeToFit>SYNC WITH THE WORLD</Text>
            </TouchableOpacity>
            {lastSyncTime && (
              <Text style={styles.lastUpdated}>Last updated {getRelativeTime(lastSyncTime)}</Text>
            )}
          </>
        )}
      </View>
    </>
  );

  return (
    <SwipeableTabView currentTab="Community">
      <ScreenContainer style={styles.container} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.title}>Community</Text>
          </View>
          <ProfileButton />
        </View>

        {/* Segment Switcher */}
        <View style={styles.switcher}>
          <TouchableOpacity
            style={[styles.switcherTab, activeTab === 'friends' && styles.switcherTabActive]}
            onPress={() => { haptics.selection(); setActiveTab('friends'); }}
            activeOpacity={0.7}
          >
            <Text style={[styles.switcherText, activeTab === 'friends' && styles.switcherTextActive]}>
              Soul Friends
            </Text>
            {pendingRequests.length > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{pendingRequests.length}</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.switcherTab, activeTab === 'unconscious' && styles.switcherTabActive]}
            onPress={() => { haptics.selection(); setActiveTab('unconscious'); }}
            activeOpacity={0.7}
          >
            <Text style={[styles.switcherText, activeTab === 'unconscious' && styles.switcherTextActive]}>
              Collective
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        {activeTab === 'friends' ? renderFriendsTab() : renderUnconsciousTab()}
      </ScreenContainer>
    </SwipeableTabView>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: theme.spacing.relaxed,
    paddingTop: theme.spacing.relaxed,
    paddingBottom: theme.spacing.compact,
  },
  headerTitleContainer: {
    flex: 1,
    marginRight: theme.spacing.compact,
  },
  title: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineL,
    color: theme.colors.goldPrimary,
    letterSpacing: theme.typography.letterSpacing.wide,
  },

  // Switcher
  switcher: {
    flexDirection: 'row',
    marginHorizontal: theme.spacing.relaxed,
    marginBottom: theme.spacing.default,
    borderRadius: theme.radius.medium,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 3,
  },
  switcherTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: theme.radius.medium - 2,
    gap: 6,
  },
  switcherTabActive: {
    backgroundColor: theme.colors.background,
  },
  switcherText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textTertiary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  switcherTextActive: {
    color: theme.colors.goldPrimary,
  },
  badge: {
    backgroundColor: theme.colors.goldPrimary,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.tight,
  },
  badgeText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: 10,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.background,
  },

  // Friends header row (title + search)
  friendsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.default,
    marginBottom: theme.spacing.tight,
  },
  friendsHeaderTitle: {
    flex: 1,
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyS,
    fontStyle: 'italic',
    color: theme.colors.textTertiary,
  },
  searchToggleButton: {
    padding: theme.spacing.compact,
  },
  searchBarAnimated: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.medium,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 12,
    height: 36,
    overflow: 'hidden',
  },
  searchIconInline: {
    marginRight: theme.spacing.tight,
  },
  searchInput: {
    flex: 1,
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textPrimary,
    padding: 0,
  },

  // Section headers
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    paddingHorizontal: theme.spacing.default,
    paddingTop: theme.spacing.compact,
    paddingBottom: theme.spacing.tight,
    gap: theme.spacing.compact,
  },
  sectionHeaderText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textTertiary,
    letterSpacing: theme.typography.letterSpacing.wider,
  },
  sectionLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.colors.border,
  },

  // Friends tab
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.relaxed,
  },
  listContent: {
    paddingHorizontal: theme.spacing.compact,
    paddingBottom: 100, // room for FAB
  },
  requestsSection: {
    marginBottom: theme.spacing.default,
    paddingHorizontal: theme.spacing.compact,
    gap: 8,
  },
  emptySearchContainer: {
    paddingVertical: theme.spacing.spacious,
    alignItems: 'center',
  },
  emptySearchText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyS,
    fontStyle: 'italic',
    color: theme.colors.textTertiary,
  },

  // FAB
  fab: {
    position: 'absolute',
    bottom: theme.spacing.relaxed,
    right: theme.spacing.relaxed,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: theme.colors.goldPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadow.md,
  },
  fabIcon: {
    fontSize: 28,
    color: theme.colors.background,
    lineHeight: 32,
    fontFamily: theme.typography.fontFamily.sans,
  },

  // The Unconscious tab (preserved)
  description: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    fontStyle: 'italic',
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: theme.typography.fontSize.bodyM * 1.5,
    paddingHorizontal: theme.spacing.relaxed,
    paddingBottom: theme.spacing.default,
  },
  globeContent: {
    flex: 1,
    justifyContent: 'center',
    minHeight: 0,
  },
  bottomSection: {
    paddingHorizontal: theme.spacing.relaxed,
    paddingBottom: theme.spacing.default,
    alignItems: 'center',
    gap: theme.spacing.compact,
    minHeight: 140,
  },
  syncButton: {
    backgroundColor: theme.colors.goldPrimary,
    paddingHorizontal: theme.spacing.vast,
    paddingVertical: theme.spacing.default,
    borderRadius: theme.radius.medium,
    ...theme.shadow.md,
    width: '100%',
    alignItems: 'center',
  },
  syncButtonText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.background,
    letterSpacing: theme.typography.letterSpacing.wider,
  },
  loadingTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingButtonText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    fontStyle: 'italic',
    color: theme.colors.background,
  },
  dotsContainer: {
    flexDirection: 'row',
    marginLeft: 2,
  },
  loadingDot: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.background,
    fontStyle: 'italic',
  },
  syncingStatus: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textTertiary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  previewStats: {
    flexDirection: 'row',
    gap: theme.spacing.relaxed,
    width: '100%',
    justifyContent: 'center',
  },
  previewStat: {
    alignItems: 'center',
    gap: theme.spacing.tight,
    flex: 1,
  },
  previewLabel: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textTertiary,
    letterSpacing: theme.typography.letterSpacing.wider,
    textTransform: 'uppercase',
  },
  previewValue: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.goldPrimary,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  lastUpdated: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textTertiary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  statsButton: {
    borderWidth: 1,
    borderColor: theme.colors.goldPrimary,
    paddingHorizontal: theme.spacing.vast,
    paddingVertical: theme.spacing.default,
    borderRadius: theme.radius.medium,
    width: '100%',
    alignItems: 'center',
  },
  statsButtonText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.goldPrimary,
    letterSpacing: theme.typography.letterSpacing.wider,
  },
});
