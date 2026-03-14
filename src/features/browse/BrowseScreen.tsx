import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Dimensions, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import type { RootStackNavigationProp } from '../../types/navigation';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../design/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { haptics } from '../../design/haptics';
import { ScreenHeader } from '../../components/navigation/ScreenHeader';
import { SwipeableTabView } from '../../components/navigation/SwipeableTabView';
import { HexagramVisual } from '../../components/hexagram/HexagramVisual';
import { HexagramContextMenu } from '../../components/ui/ContextMenuWrapper';
import { getAllHexagramSummaries } from '../../lib/hexagram-loader';
import { EmptyState } from '../../components/ui/EmptyState';
import { ScreenContainer } from '../../components/ui/ScreenContainer';
import { InfoBottomSheet } from '../../components/ui/InfoBottomSheet';
import { BaguaIllustration } from '../../components/ui/illustrations/BaguaIllustration';
import { IllustrationContainer, InfoParagraph, InfoSubheading, InfoLabel, InfoBulletList, InfoBullet } from '../../components/ui/InfoContent';

// Calculate exact grid item width to prevent layout recalculation
const SCREEN_WIDTH = Dimensions.get('window').width;
const HORIZONTAL_PADDING = theme.spacing.default * 2; // left + right
const GRID_GAP = theme.spacing.compact;
const ITEMS_PER_ROW = 4;
const TOTAL_GAP_WIDTH = GRID_GAP * (ITEMS_PER_ROW - 1);
const AVAILABLE_WIDTH = SCREEN_WIDTH - HORIZONTAL_PADDING - TOTAL_GAP_WIDTH;
const ITEM_WIDTH = Math.floor(AVAILABLE_WIDTH / ITEMS_PER_ROW);

type DisplayMode = 'grid' | 'list';

type HexagramItem = { id: string; number: number; name: string; chinese: string; pinyin: string };

export default function BrowseScreen() {
  const { t } = useTranslation();
  const { theme: dynamicTheme } = useTheme();

  // Generate hexagram data with localized names (re-computed on language change)
  const HEXAGRAM_DATA: HexagramItem[] = useMemo(() =>
    getAllHexagramSummaries().map(hex => ({
      id: `${hex.number}`,
      number: hex.number,
      name: hex.name,
      chinese: hex.chinese,
      pinyin: hex.pinyin,
    })),
  [t]);
  const navigation = useNavigation<RootStackNavigationProp>();
  const styles = createStyles(dynamicTheme);
  const [searchQuery, setSearchQuery] = useState('');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('grid');
  const [infoSheetOpen, setInfoSheetOpen] = useState(false);

  const handleHexagramPress = useCallback((number: number) => {
    haptics.selection();
    navigation.navigate('HexagramDetail', { hexagramNumber: number });
  }, [navigation]);

  // Filter hexagrams based on search query
  const filteredHexagrams = useMemo(() => {
    if (!searchQuery.trim()) {
      return HEXAGRAM_DATA;
    }

    const query = searchQuery.toLowerCase().trim();
    return HEXAGRAM_DATA.filter(hexagram => {
      const numberMatch = hexagram.number.toString().includes(query);
      const nameMatch = hexagram.name.toLowerCase().includes(query);
      const chineseMatch = hexagram.chinese.includes(query);
      
      return numberMatch || nameMatch || chineseMatch;
    });
  }, [searchQuery]);

  const renderGridItem = useCallback(({ item }: { item: HexagramItem }) => (
    <HexagramContextMenu
      hexagramNumber={item.number}
      hexagramName={item.name}
      onViewDetails={() => handleHexagramPress(item.number)}
    >
      <View
        style={styles.gridItem}
      >
        <Text style={styles.gridNumber}>{item.number}</Text>
        <View style={styles.hexagramIcon}>
          <HexagramVisual hexagramNumber={item.number} size="small" />
        </View>
        <Text style={styles.gridChinese} numberOfLines={1}>{item.chinese} · {item.pinyin}</Text>
      </View>
    </HexagramContextMenu>
  ), [handleHexagramPress, styles]);

  const renderListItem = useCallback(({ item }: { item: HexagramItem }) => (
    <HexagramContextMenu
      hexagramNumber={item.number}
      hexagramName={item.name}
      onViewDetails={() => handleHexagramPress(item.number)}
    >
      <View
        style={styles.listItem}
      >
        <View style={styles.listHexagramContainer}>
          <HexagramVisual hexagramNumber={item.number} size="tiny" />
        </View>
        <View style={styles.listInfo}>
          <Text style={styles.listNumber}>{item.number}. {item.chinese} · {item.pinyin}</Text>
          <Text style={styles.listName} numberOfLines={1}>{item.name}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={dynamicTheme.colors.textSecondary} />
      </View>
    </HexagramContextMenu>
  ), [handleHexagramPress, styles, dynamicTheme]);

  // Memoize key extractor
  const keyExtractor = useCallback((item: HexagramItem) => item.id, []);

  // Calculate item layout for better FlatList performance
  const getItemLayout = useCallback(
    (_: any, index: number) => ({
      length: ITEM_WIDTH + GRID_GAP,
      offset: (ITEM_WIDTH + GRID_GAP) * Math.floor(index / ITEMS_PER_ROW),
      index,
    }),
    []
  );

  return (
    <SwipeableTabView currentTab="Browse">
      <ScreenContainer style={styles.container} edges={['top']}>
        <ScreenHeader
          title={t('browse.title')}
          subtitle={searchQuery.trim() ? t('browse.filteredHexagrams', { count: filteredHexagrams.length }) : t('browse.allHexagrams')}
          onInfoPress={() => { haptics.selection(); setInfoSheetOpen(true); }}
          infoAccessibilityLabel={t('infoSheet.browse.title')}
        />

      {/* Search and Display Mode Controls */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={dynamicTheme.colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('browse.searchPlaceholder')}
            placeholderTextColor={dynamicTheme.colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              style={styles.clearButton}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={t('browse.clearSearch')}
            >
              <Ionicons name="close-circle" size={20} color={dynamicTheme.colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
        <View style={styles.displayModeToggle}>
          <TouchableOpacity
            onPress={() => {
              haptics.selection();
              setDisplayMode('grid');
            }}
            style={[styles.displayModeButton, displayMode === 'grid' && styles.displayModeButtonActive]}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={t('browse.gridView')}
            accessibilityState={{ selected: displayMode === 'grid' }}
          >
            <Ionicons
              name="grid"
              size={20}
              color={displayMode === 'grid' ? dynamicTheme.colors.goldPrimary : dynamicTheme.colors.textSecondary}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              haptics.selection();
              setDisplayMode('list');
            }}
            style={[styles.displayModeButton, displayMode === 'list' && styles.displayModeButtonActive]}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={t('browse.listView')}
            accessibilityState={{ selected: displayMode === 'list' }}
          >
            <Ionicons
              name="list"
              size={20}
              color={displayMode === 'list' ? dynamicTheme.colors.goldPrimary : dynamicTheme.colors.textSecondary}
            />
          </TouchableOpacity>
        </View>
      </View>

      {filteredHexagrams.length === 0 ? (
        <EmptyState
          icon="🔍"
          title={t('browse.emptyTitle')}
          subtitle={t('browse.emptySubtitle')}
          compact
        />
      ) : displayMode === 'grid' ? (
        <FlatList
          key="grid"
          data={filteredHexagrams}
          renderItem={renderGridItem}
          keyExtractor={keyExtractor}
          numColumns={ITEMS_PER_ROW}
          contentContainerStyle={styles.content}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={true}
          maxToRenderPerBatch={20}
          initialNumToRender={24}
          windowSize={10}
          updateCellsBatchingPeriod={50}
          getItemLayout={getItemLayout}
        />
      ) : (
        <FlatList
          key="list"
          data={filteredHexagrams}
          renderItem={renderListItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={true}
          maxToRenderPerBatch={15}
          initialNumToRender={20}
          windowSize={10}
          updateCellsBatchingPeriod={50}
        />
      )}
      </ScreenContainer>

      <InfoBottomSheet
        isOpen={infoSheetOpen}
        onClose={() => setInfoSheetOpen(false)}
        title={t('infoSheet.browse.title')}
      >
        <IllustrationContainer>
          <BaguaIllustration size={120} />
        </IllustrationContainer>
        <InfoParagraph>{t('infoSheet.browse.intro')}</InfoParagraph>

        <InfoSubheading>{t('infoSheet.browse.hexagramsTitle')}</InfoSubheading>
        <InfoParagraph>{t('infoSheet.browse.hexagramsBody')}</InfoParagraph>
        <InfoLabel>{t('infoSheet.browse.classicText')}</InfoLabel>
        <InfoBulletList>
          <InfoBullet prefix={t('infoSheet.browse.classicJudgment').split(' — ')[0]}>{t('infoSheet.browse.classicJudgment').split(' — ')[1]}</InfoBullet>
          <InfoBullet prefix={t('infoSheet.browse.classicImage').split(' — ')[0]}>{t('infoSheet.browse.classicImage').split(' — ')[1]}</InfoBullet>
          <InfoBullet prefix={t('infoSheet.browse.classicLines').split(' — ')[0]}>{t('infoSheet.browse.classicLines').split(' — ')[1]}</InfoBullet>
        </InfoBulletList>

        <InfoSubheading>{t('infoSheet.browse.exploreTitle')}</InfoSubheading>
        <InfoParagraph>{t('infoSheet.browse.exploreBody')}</InfoParagraph>
      </InfoBottomSheet>
    </SwipeableTabView>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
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
  displayModeToggle: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    height: 40,
    padding: 2,
    gap: 2,
  },
  displayModeButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.medium - 2,
  },
  displayModeButtonActive: {
    backgroundColor: theme.colors.background,
  },
  content: {
    paddingHorizontal: theme.spacing.default,
    paddingTop: theme.spacing.default,
    paddingBottom: theme.spacing.vast,
  },
  row: {
    justifyContent: 'flex-start',
    gap: theme.spacing.compact,
    paddingVertical: theme.spacing.compact / 2,
  },
  gridItem: {
    width: ITEM_WIDTH,
    height: ITEM_WIDTH,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.subtle,
    padding: theme.spacing.compact,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridNumber: {
    position: 'absolute',
    top: theme.spacing.compact,
    left: theme.spacing.compact,
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.goldMuted,
    fontWeight: theme.typography.fontWeight.medium,
  },
  hexagramIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridChinese: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    right: 4,
    textAlign: 'center',
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textSecondary,
  },
  listContent: {
    padding: theme.spacing.default,
    paddingBottom: theme.spacing.vast,
    gap: theme.spacing.compact,
  },
  listItem: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    padding: theme.spacing.default,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.default,
  },
  listHexagramContainer: {
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listInfo: {
    flex: 1,
  },
  listNumber: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.goldPrimary,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  listName: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textPrimary,
    marginTop: 2,
  },

});
