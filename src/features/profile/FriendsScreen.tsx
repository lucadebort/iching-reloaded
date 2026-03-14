/**
 * FriendsScreen — 5th bottom tab
 * Soul friends list, search, pending requests, add FAB.
 * Extracted from ProfileScreen's "friends" sub-tab.
 */

import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useFriends } from '../../contexts/FriendsContext';
import type { FriendWithProfile } from '../../services/FriendsService';
import type { RootStackNavigationProp } from '../../types/navigation';
import { haptics } from '../../design/haptics';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '../../components/ui/EmptyState';
import { FriendsListSkeleton } from '../../components/ui/Skeleton';
import { FriendCard } from '../../components/community/FriendCard';
import { FriendRequestCard } from '../../components/community/FriendRequestCard';
import { ScreenContainer } from '../../components/ui/ScreenContainer';
import { ScreenHeader } from '../../components/navigation/ScreenHeader';
import { SwipeableTabView } from '../../components/navigation/SwipeableTabView';
import { InfoBottomSheet } from '../../components/ui/InfoBottomSheet';
import { InfoSubheading, InfoParagraph, IllustrationContainer } from '../../components/ui/InfoContent';
import { FriendsIllustration } from '../../components/ui/illustrations/FriendsIllustration';

export function FriendsScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<RootStackNavigationProp>();
  const { theme: dynamicTheme } = useTheme();
  const { isAuthenticated, hasUsername } = useAuth();
  const { friends, pendingRequests, isLoading: friendsLoading, refresh, acceptRequest, declineRequest } = useFriends();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await refresh();
    setIsRefreshing(false);
  }, [refresh]);
  const styles = useMemo(() => createStyles(dynamicTheme), [dynamicTheme]);

  // Info sheet
  const [infoSheetOpen, setInfoSheetOpen] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  // Handlers
  const handleAddFriend = useCallback(() => {
    haptics.selection();
    navigation.navigate('AddFriend');
  }, [navigation]);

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

  // Alphabetical sections
  const friendSections = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = friends.filter(f => {
      if (!query) return true;
      const name = (f.display_name || f.username || '').toLowerCase();
      const uname = (f.username || '').toLowerCase();
      return name.includes(query) || uname.includes(query);
    });

    filtered.sort((a, b) => {
      const nameA = (a.display_name || a.username || '#').toLowerCase();
      const nameB = (b.display_name || b.username || '#').toLowerCase();
      return nameA.localeCompare(nameB);
    });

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

  const header = (
    <>
      <ScreenHeader
        title={t('profile.friends')}
        subtitle={t('profile.friendsSubtitle')}
        onInfoPress={() => setInfoSheetOpen(true)}
        infoAccessibilityLabel={t('profile.friendsInfoA11y')}
      />
      <InfoBottomSheet
        isOpen={infoSheetOpen}
        onClose={() => setInfoSheetOpen(false)}
        title={t('infoSheet.friends.title')}
      >
        <IllustrationContainer>
          <FriendsIllustration />
        </IllustrationContainer>
        <InfoSubheading>{t('infoSheet.friends.connectionsTitle')}</InfoSubheading>
        <InfoParagraph>{t('infoSheet.friends.connectionsBody')}</InfoParagraph>
        <InfoSubheading>{t('infoSheet.friends.affinityTitle')}</InfoSubheading>
        <InfoParagraph>{t('infoSheet.friends.affinityBody')}</InfoParagraph>
      </InfoBottomSheet>
    </>
  );

  const renderBody = () => {
    if (!isAuthenticated) {
      return (
        <View style={styles.emptyContainer}>
          <EmptyState
            title={t('profile.friendsSignInTitle')}
            subtitle={t('profile.friendsSignInSubtitle')}
            actionLabel={t('common.signIn')}
            onAction={() => navigation.navigate('SignIn')}
          />
        </View>
      );
    }
    if (!hasUsername) {
      return (
        <View style={styles.emptyContainer}>
          <EmptyState
            title={t('profile.friendsChooseNameTitle')}
            subtitle={t('profile.friendsChooseNameSubtitle')}
            actionLabel={t('profile.friendsChooseNameBtn')}
            onAction={() => navigation.navigate('UsernameSetup')}
          />
        </View>
      );
    }
    if (friendsLoading && friends.length === 0 && pendingRequests.length === 0) {
      return <FriendsListSkeleton />;
    }
    if (friends.length === 0 && pendingRequests.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <EmptyState
            title={t('profile.friendsEmptyTitle')}
            subtitle={t('profile.friendsEmptySubtitle')}
            actionLabel={t('profile.friendsFindBtn')}
            onAction={handleAddFriend}
          />
        </View>
      );
    }
    return (
      <>

      {/* Search bar + Add friend button */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={dynamicTheme.colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={t('profile.friendsSearchPlaceholder')}
            placeholderTextColor={dynamicTheme.colors.textSecondary}
            style={styles.searchInput}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              style={styles.clearButton}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close-circle" size={20} color={dynamicTheme.colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          onPress={handleAddFriend}
          style={styles.addButton}
          activeOpacity={0.7}
          accessibilityLabel={t('profile.friendsFindBtn')}
          accessibilityRole="button"
        >
          <Ionicons name="person-add" size={20} color={dynamicTheme.colors.goldPrimary} />
        </TouchableOpacity>
      </View>

      <SectionList
        sections={friendSections}
        keyExtractor={item => item.id}
        stickySectionHeadersEnabled
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={isRefreshing}
        onRefresh={handleRefresh}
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
          <View style={styles.friendsSectionHeader}>
            <Text style={styles.friendsSectionHeaderText}>{section.title}</Text>
            <View style={styles.friendsSectionLine} />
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
              <Text style={styles.emptySearchText}>{t('profile.friendsNoMatch', { query: searchQuery })}</Text>
            </View>
          ) : null
        }
      />
    </>
    );
  };

  return (
    <SwipeableTabView currentTab="Friends">
      <ScreenContainer edges={['top']}>
        {header}
        {renderBody()}
      </ScreenContainer>
    </SwipeableTabView>
  );
}

const createStyles = (theme: ReturnType<typeof import('../../contexts/ThemeContext').useTheme>['theme']) =>
  StyleSheet.create({
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      paddingHorizontal: theme.spacing.relaxed,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.default,
      paddingVertical: theme.spacing.compact,
      gap: theme.spacing.compact,
    },
    searchBar: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.medium,
      paddingHorizontal: theme.spacing.default,
      height: 40,
    },
    searchIcon: {
      marginRight: theme.spacing.compact,
    },
    searchInput: {
      flex: 1,
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textPrimary,
    },
    clearButton: {
      marginLeft: theme.spacing.compact,
    },
    addButton: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.medium,
    },
    listContent: {
      paddingHorizontal: theme.spacing.compact,
      paddingBottom: 100,
    },
    requestsSection: {
      marginBottom: theme.spacing.default,
      paddingHorizontal: theme.spacing.compact,
      gap: 8,
    },
    friendsSectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.background,
      paddingHorizontal: theme.spacing.default,
      paddingTop: theme.spacing.compact,
      paddingBottom: theme.spacing.tight,
      gap: theme.spacing.compact,
    },
    friendsSectionHeaderText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      fontWeight: theme.typography.fontWeight.semibold,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.wider,
    },
    friendsSectionLine: {
      flex: 1,
      height: StyleSheet.hairlineWidth,
      backgroundColor: theme.colors.border,
    },
    emptySearchContainer: {
      paddingVertical: theme.spacing.spacious,
      alignItems: 'center',
    },
    emptySearchText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textTertiary,
    },
  });
