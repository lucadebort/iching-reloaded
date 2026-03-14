import { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  ScrollView,
  Modal,
  FlatList,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../types/navigation';
import { Ionicons } from '@expo/vector-icons';
import { theme, withOpacity } from '../../design/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { haptics } from '../../design/haptics';
import { getReadings, type Reading } from '../../lib/storage';
import { trigrams, hexagramComposition } from '../../lib/hexagram-lookup';
import { getHexagramSummary } from '../../lib/hexagram-loader';
import { ReadingListItem } from '../../components/readings/ReadingListItem';
import { HexagramVisual } from '../../components/hexagram/HexagramVisual';
import { InsightsScreenSkeleton } from '../../components/ui/Skeleton';
import { useTranslation } from 'react-i18next';

// Fuxi binary order: 111 (7) → 000 (0)
// Binary value to trigram key mapping
const FUXI_ORDER: string[] = [
  'heaven',   // 111 = 7
  'lake',     // 110 = 6
  'fire',     // 101 = 5
  'thunder',  // 100 = 4
  'wind',     // 011 = 3
  'water',    // 010 = 2
  'mountain', // 001 = 1
  'earth',    // 000 = 0
];

// Get binary string for display (e.g., "111", "110")
function trigramToBinary(trigramKey: string): string {
  const t = trigrams[trigramKey];
  // lines are [bottom, middle, top], we want to display top-to-bottom
  return t.lines.map(l => l ? '1' : '0').reverse().join('');
}

// Get hexagram number from upper/lower trigram keys
function getHexagramFromTrigrams(upper: string, lower: string): number | null {
  for (const [numStr, composition] of Object.entries(hexagramComposition)) {
    if (composition.upper === upper && composition.lower === lower) {
      return parseInt(numStr, 10);
    }
  }
  return null;
}

interface HexagramStats {
  hexagramNumber: number;
  count: number;
  readings: Reading[];
}

export default function InsightsScreen() {
  const { t } = useTranslation();
  const { theme: dynamicTheme } = useTheme();
  const navigation = useNavigation<RootStackNavigationProp>();
  const { width: screenWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [allReadings, setAllReadings] = useState<Reading[]>([]);
  const [selectedCell, setSelectedCell] = useState<HexagramStats | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const loadReadings = useCallback(async () => {
    setIsLoading(true);
    try {
      const readings = await getReadings(1000);
      setAllReadings(readings);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Reload data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadReadings();
    }, [loadReadings])
  );

  // Calculate hexagram encounter counts
  const hexagramCounts = useMemo(() => {
    const counts: { [key: number]: { count: number; readings: Reading[] } } = {};
    
    // Initialize all 64 hexagrams
    for (let i = 1; i <= 64; i++) {
      counts[i] = { count: 0, readings: [] };
    }
    
    // Count encounters (both primary and as changing result)
    allReadings.forEach(reading => {
      // Primary hexagram
      if (counts[reading.hexagramNumber]) {
        counts[reading.hexagramNumber].count++;
        counts[reading.hexagramNumber].readings.push(reading);
      }
    });
    
    return counts;
  }, [allReadings]);

  // Find max count for normalization
  const maxCount = useMemo(() => {
    return Math.max(1, ...Object.values(hexagramCounts).map(h => h.count));
  }, [hexagramCounts]);

  // Calculate cell size based on screen width
  const gridPadding = theme.spacing.default * 2;
  const labelWidth = 32; // Space for row/column labels
  const cellGap = 2;
  const availableWidth = screenWidth - gridPadding - labelWidth;
  const cellSize = Math.floor((availableWidth - cellGap * 7) / 8);

  const handleBack = () => {
    haptics.selection();
    navigation.goBack();
  };

  const handleCellPress = useCallback((upper: string, lower: string) => {
    const hexNum = getHexagramFromTrigrams(upper, lower);
    if (hexNum && hexagramCounts[hexNum]) {
      haptics.selection();
      setSelectedCell({
        hexagramNumber: hexNum,
        count: hexagramCounts[hexNum].count,
        readings: hexagramCounts[hexNum].readings,
      });
      setModalVisible(true);
    }
  }, [hexagramCounts]);

  const handleReadingPress = (reading: Reading) => {
    haptics.selection();
    setModalVisible(false);
    // Navigate to reading detail
    navigation.navigate('ReadingDetail', {
      readingId: reading.id,
      hexagramNumber: reading.hexagramNumber,
      changingLines: reading.changingLines,
      futureHexagram: reading.futureHexagram,
      lines: reading.lines,
      initialNotes: reading.notes,
    });
  };

  const formatReadingDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return t('readingItem.today');
    } else if (date.toDateString() === yesterday.toDateString()) {
      return t('readingItem.yesterday');
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  // Get cell color based on count
  const getCellColor = (count: number): string => {
    if (count === 0) {
      return dynamicTheme.colors.surface;
    }
    
    // Normalize to 0-1 range
    const intensity = count / maxCount;
    
    // Interpolate from muted gold to bright gold
    // Using opacity-based approach for simplicity
    if (intensity < 0.25) {
      return withOpacity(dynamicTheme.colors.goldMuted, 0.25); // 25% opacity
    } else if (intensity < 0.5) {
      return withOpacity(dynamicTheme.colors.goldMuted, 0.50); // 50% opacity
    } else if (intensity < 0.75) {
      return dynamicTheme.colors.goldMuted;
    } else {
      return dynamicTheme.colors.goldPrimary;
    }
  };

  const styles = createStyles(dynamicTheme);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel={t('common.goBack')}>
            <Ionicons name="chevron-back" size={24} color={dynamicTheme.colors.goldPrimary} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>{t('insights.title')}</Text>
            <Text style={styles.subtitle}>{t('insights.subtitle')}</Text>
          </View>
          <View style={styles.backButton} />
        </View>
        <InsightsScreenSkeleton />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel={t('common.goBack')}>
          <Ionicons name="chevron-back" size={24} color={dynamicTheme.colors.goldPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>{t('insights.title')}</Text>
          <Text style={styles.subtitle}>{t('insights.subtitle')}</Text>
        </View>
        <View style={styles.backButton} />
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Description */}
        <Text style={styles.description}>
          {t('insights.description')}
        </Text>

        {/* Grid Container */}
        <View style={styles.gridContainer}>
          {/* Column headers (lower trigrams) */}
          <View style={styles.columnHeaders}>
            <View style={{ width: labelWidth }} />
            {FUXI_ORDER.map((trigramKey) => (
              <View key={trigramKey} style={[styles.columnHeader, { width: cellSize }]}>
                <Text style={styles.trigramSymbol}>{trigrams[trigramKey].symbol}</Text>
              </View>
            ))}
          </View>

          {/* Grid rows */}
          {FUXI_ORDER.map((upperKey, rowIndex) => (
            <View key={upperKey} style={styles.gridRow}>
              {/* Row label (upper trigram) */}
              <View style={[styles.rowLabel, { width: labelWidth }]}>
                <Text style={styles.trigramSymbol}>{trigrams[upperKey].symbol}</Text>
              </View>

              {/* Cells */}
              {FUXI_ORDER.map((lowerKey, colIndex) => {
                const hexNum = getHexagramFromTrigrams(upperKey, lowerKey);
                const count = hexNum ? hexagramCounts[hexNum]?.count || 0 : 0;
                const cellColor = getCellColor(count);

                return (
                  <TouchableOpacity
                    key={`${rowIndex}-${colIndex}`}
                    style={[
                      styles.cell,
                      {
                        width: cellSize,
                        height: cellSize,
                        backgroundColor: cellColor,
                        marginRight: colIndex < 7 ? cellGap : 0,
                      },
                    ]}
                    onPress={() => handleCellPress(upperKey, lowerKey)}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={`${hexNum ? t('dailyHexagram.hexagramNumber', { number: hexNum }) : ''}${count > 0 ? `, ${t('insights.cellEncountered', { count })}` : `, ${t('insights.cellNotEncountered')}`}`}
                  >
                    {count > 0 && (
                      <Text style={[
                        styles.cellCount,
                        { color: count >= maxCount * 0.5 ? dynamicTheme.colors.background : dynamicTheme.colors.textSecondary }
                      ]}>
                        {count}
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>

        {/* Legend */}
        <View style={styles.legend}>
          <Text style={styles.legendLabel}>{t('insights.legendLess')}</Text>
          <View style={styles.legendGradient}>
            <View style={[styles.legendCell, { backgroundColor: dynamicTheme.colors.surface }]} />
            <View style={[styles.legendCell, { backgroundColor: withOpacity(dynamicTheme.colors.goldMuted, 0.25) }]} />
            <View style={[styles.legendCell, { backgroundColor: withOpacity(dynamicTheme.colors.goldMuted, 0.50) }]} />
            <View style={[styles.legendCell, { backgroundColor: dynamicTheme.colors.goldMuted }]} />
            <View style={[styles.legendCell, { backgroundColor: dynamicTheme.colors.goldPrimary }]} />
          </View>
          <Text style={styles.legendLabel}>{t('insights.legendMore')}</Text>
        </View>

        {/* Stats summary */}
        <View style={styles.statsSummary}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{allReadings.length}</Text>
            <Text style={styles.statLabel}>{t('insights.statTotalReadings')}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {Object.values(hexagramCounts).filter(h => h.count > 0).length}
            </Text>
            <Text style={styles.statLabel}>{t('insights.statUniqueHexagrams')}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {64 - Object.values(hexagramCounts).filter(h => h.count > 0).length}
            </Text>
            <Text style={styles.statLabel}>{t('insights.statUnexplored')}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Detail Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: dynamicTheme.colors.background }]}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={styles.modalCloseButton}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={t('insights.closeDetail')}
            >
              <Ionicons name="close" size={24} color={dynamicTheme.colors.goldMuted} />
            </TouchableOpacity>
            <View style={styles.modalTitleContainer}>
              <Text style={[styles.modalSubtitle, { color: dynamicTheme.colors.textSecondary }]}>
                {selectedCell?.count === 0
                  ? t('insights.modalNotEncountered')
                  : t('insights.modalEncountered', { count: selectedCell?.count ?? 0 })
                }
              </Text>
            </View>
          </View>

          {/* Hexagram Display */}
          {selectedCell && getHexagramSummary(selectedCell.hexagramNumber) && (
            <TouchableOpacity
              style={styles.hexagramDisplay}
              onPress={() => {
                setModalVisible(false);
                navigation.navigate('HexagramDetail', { hexagramNumber: selectedCell.hexagramNumber });
              }}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={t('insights.viewHexagram', { number: selectedCell.hexagramNumber })}
            >
              <Text style={[styles.hexagramDisplayNumber, { color: dynamicTheme.colors.textTertiary }]}>
                {selectedCell.hexagramNumber}
              </Text>
              <HexagramVisual hexagramNumber={selectedCell.hexagramNumber} size="medium" />
              <Text style={[styles.hexagramDisplayName, { color: dynamicTheme.colors.goldPrimary }]}>
                {getHexagramSummary(selectedCell.hexagramNumber)?.name}
              </Text>
              <Text style={[styles.hexagramDisplayChinese, { color: dynamicTheme.colors.textSecondary }]}>
                {getHexagramSummary(selectedCell.hexagramNumber)?.chinese} · {getHexagramSummary(selectedCell.hexagramNumber)?.pinyin}
              </Text>
            </TouchableOpacity>
          )}

          {selectedCell && selectedCell.readings.length > 0 ? (
            <FlatList
              data={selectedCell.readings}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.modalContent}
              ListHeaderComponent={
                <Text style={[styles.readingsHeader, { color: dynamicTheme.colors.textTertiary }]}>
                  {t('insights.yourEncounters')}
                </Text>
              }
              renderItem={({ item }) => (
                <ReadingListItem
                  reading={item}
                  onPress={handleReadingPress}
                  formatDate={formatReadingDate}
                />
              )}
            />
          ) : (
            <View style={styles.emptyModal}>
              <Text style={[styles.emptyText, { color: dynamicTheme.colors.textTertiary }]}>
                {t('insights.notEncounteredYet')}
              </Text>
              <Text style={[styles.emptyHint, { color: dynamicTheme.colors.textTertiary }]}>
                {t('insights.notEncounteredHint')}
                <Text
                  style={{ color: dynamicTheme.colors.goldPrimary }}
                  onPress={() => {
                    if (selectedCell) {
                      setModalVisible(false);
                      navigation.navigate('HexagramDetail', { hexagramNumber: selectedCell.hexagramNumber });
                    }
                  }}
                  accessibilityRole="link"
                  accessibilityLabel={t('insights.learnAboutIt')}
                >
                  {t('insights.learnAboutIt')}
                </Text>
                .
              </Text>
            </View>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const createStyles = (dynamicTheme: typeof theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: dynamicTheme.colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.default,
      paddingVertical: theme.spacing.compact,
    },
    backButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerCenter: {
      flex: 1,
      alignItems: 'center',
    },
    title: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineM,
      color: dynamicTheme.colors.goldPrimary,
      letterSpacing: theme.typography.letterSpacing.wide,
    },
    subtitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: dynamicTheme.colors.textTertiary,
      marginTop: 2,
    },
    scrollView: {
      flex: 1,
    },
    content: {
      padding: theme.spacing.default,
      paddingBottom: theme.spacing.vast,
    },
    description: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: dynamicTheme.colors.textSecondary,
      textAlign: 'center',
      marginBottom: theme.spacing.relaxed,
      lineHeight: 20,
    },
    gridContainer: {
      alignItems: 'center',
    },
    columnHeaders: {
      flexDirection: 'row',
      marginBottom: theme.spacing.tight,
    },
    columnHeader: {
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 2,
    },
    gridRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 2,
    },
    rowLabel: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    trigramSymbol: {
      fontSize: 14,
      color: dynamicTheme.colors.textTertiary,
    },
    cell: {
      borderRadius: 4,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cellCount: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: 10,
      fontWeight: theme.typography.fontWeight.medium,
    },
    legend: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: theme.spacing.relaxed,
      gap: theme.spacing.compact,
    },
    legendLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: dynamicTheme.colors.textTertiary,
    },
    legendGradient: {
      flexDirection: 'row',
      gap: 4,
    },
    legendCell: {
      width: 20,
      height: 20,
      borderRadius: 4,
    },
    statsSummary: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginTop: theme.spacing.spacious,
      paddingTop: theme.spacing.relaxed,
      borderTopWidth: 1,
      borderTopColor: dynamicTheme.colors.border,
    },
    statItem: {
      alignItems: 'center',
    },
    statValue: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
      color: dynamicTheme.colors.goldPrimary,
    },
    statLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: dynamicTheme.colors.textTertiary,
      marginTop: 4,
    },
    modalContainer: {
      flex: 1,
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: theme.spacing.default,
      borderBottomWidth: 1,
      borderBottomColor: dynamicTheme.colors.border,
    },
    modalCloseButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    modalTitleContainer: {
      flex: 1,
      marginLeft: theme.spacing.compact,
    },
    modalTitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
    },
    modalSubtitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      marginTop: 2,
    },
    modalContent: {
      padding: theme.spacing.default,
      gap: theme.spacing.compact,
    },
    hexagramDisplay: {
      alignItems: 'center',
      paddingVertical: theme.spacing.relaxed,
      borderBottomWidth: 1,
      borderBottomColor: dynamicTheme.colors.border,
    },
    hexagramDisplayNumber: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      marginBottom: theme.spacing.compact,
    },
    hexagramDisplayName: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineM,
      marginTop: theme.spacing.compact,
      textAlign: 'center',
    },
    hexagramDisplayChinese: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      marginTop: 2,
    },
    readingsHeader: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      textTransform: 'uppercase',
      letterSpacing: theme.typography.letterSpacing.wider,
      marginBottom: theme.spacing.compact,
    },
    emptyModal: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.spacing.spacious,
    },
    emptyText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      textAlign: 'center',
      marginBottom: theme.spacing.compact,
    },
    emptyHint: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      textAlign: 'center',
    },
  });