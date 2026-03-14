import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated, ActivityIndicator, LayoutAnimation, Platform, UIManager } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState, useRef, useEffect } from 'react';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList, RootStackNavigationProp } from '../../types/navigation';
import { theme } from '../../design/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { haptics } from '../../design/haptics';
import { HexagramVisual } from '../../components/hexagram/HexagramVisual';
import { getHexagramFullData, type HexagramFullData } from '../../lib/hexagram-loader';
import { getHexagramTrigrams } from '../../lib/hexagram-lookup';
import { logger } from '../../utils/logger';
import { getReadings, type Reading } from '../../lib/storage';
import { shareHexagram } from '../../components/ui/ContextMenuWrapper';
import { Ionicons } from '@expo/vector-icons';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type HexagramDetailRouteProp = RouteProp<RootStackParamList, 'HexagramDetail'>;

export default function HexagramDetailScreen() {
  const { t } = useTranslation();
  const { theme: dynamicTheme } = useTheme();
  const route = useRoute<HexagramDetailRouteProp>();
  const navigation = useNavigation<RootStackNavigationProp>();
  const { hexagramNumber } = route.params;
  const [hexagram, setHexagram] = useState<HexagramFullData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [journeyExpanded, setJourneyExpanded] = useState(false);
  const [userReadings, setUserReadings] = useState<Reading[]>([]);
  const trigrams = getHexagramTrigrams(hexagramNumber);
  const insets = useSafeAreaInsets();

  // Detect if screen is rendered within a modal navigation context
  // (e.g., Profile → Insights → HexagramDetail). In modal cards,
  // the card itself provides top spacing, so full safe area insets
  // would create excessive padding.
  const navState = navigation.getState();
  const routeIndex = navState.index;
  const isInModalStack = navState.routes
    .slice(1, routeIndex)
    .some(r => r.name === 'Profile' || r.name === 'ReadingDetail');
  const topInset = isInModalStack ? theme.spacing.default : insets.top;

  const scrollY = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef<ScrollView>(null);
  const [showStickyHeader, setShowStickyHeader] = useState(false);
  const [stickyThreshold, setStickyThreshold] = useState(200); // Default, will be calculated

  // Load hexagram data lazily
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const data = await getHexagramFullData(hexagramNumber);
        setHexagram(data || null);

        // Load user's readings for this hexagram
        const allReadings = await getReadings(1000);
        const filtered = allReadings.filter(r => r.hexagramNumber === hexagramNumber);
        setUserReadings(filtered);
      } catch (error) {
        logger.error('[HexagramDetailScreen] Error loading data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [hexagramNumber]);

  const handleBack = () => {
    haptics.selection();
    navigation.goBack();
  };

  const handleShare = async () => {
    await shareHexagram(hexagramNumber);
  };

  const handleToggleJourney = () => {
    haptics.selection();
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const willExpand = !journeyExpanded;
    setJourneyExpanded(willExpand);
    
    // Scroll to bottom after expanding
    if (willExpand) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  };

  // Format date for journey section
  const formatJourneyDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    {
      useNativeDriver: false,
      listener: (event: any) => {
        const offsetY = event.nativeEvent.contentOffset.y;
        // Show sticky header when nameContainer border scrolls past sticky header bottom
        setShowStickyHeader(offsetY > stickyThreshold);
      },
    }
  );

  // Calculate sticky header height (insets.top for threshold logic, topInset for visual)
  const stickyHeaderHeight = insets.top + theme.spacing.compact * 2 + 40;

  // Measure nameContainer to calculate when its border exits the sticky header area
  const handleNameContainerLayout = (event: any) => {
    const { y, height } = event.nativeEvent.layout;
    // Threshold = bottom of nameContainer - sticky header height + insets.top + extra buffer
    // Adding 16px buffer to ensure border is fully hidden before sticky header appears
    setStickyThreshold(y + height - stickyHeaderHeight + insets.top + 16);
  };

  // Convert lines object to array for rendering
  const linesArray = hexagram?.lines
    ? Object.entries(hexagram.lines).map(([position, lineData]) => ({
        position: Number(position),
        text: typeof lineData === 'string' ? lineData : lineData.text,
        commentary: typeof lineData === 'string' ? undefined : lineData.commentary,
      }))
    : [];

  const styles = createStyles(dynamicTheme);

  // Loading state
  if (isLoading || !hexagram) {
    return (
      <View style={[styles.container, { paddingTop: topInset }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={dynamicTheme.colors.goldPrimary} />
          <Text style={styles.loadingText}>{t('browse.revealing')}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Sticky Header - appears when scrolled past Chinese name */}
      {showStickyHeader && (
        <View style={[styles.stickyHeader, { paddingTop: topInset }]}>
          <View style={styles.stickyHeaderContent}>
            <Text style={styles.stickyNumber}>{hexagramNumber}</Text>
            <HexagramVisual hexagramNumber={hexagramNumber} size="tiny" />
            <View style={styles.stickyTitleContainer}>
              <Text style={styles.stickyName}>{hexagram.name}</Text>
              <Text style={styles.stickyChinese}>{hexagram.chinese} · {hexagram.pinyin}</Text>
            </View>
          </View>
        </View>
      )}

      {/* Fixed Back Button - always visible */}
      <View style={[styles.fixedBackContainer, { top: topInset + theme.spacing.compact }]}>
        <TouchableOpacity
          onPress={handleBack}
          style={styles.backButton}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={t('accessibility.goBack')}
        >
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
      </View>

      {/* Fixed Share Button - always visible */}
      <View style={[styles.fixedShareContainer, { top: topInset + theme.spacing.compact }]}>
        <TouchableOpacity
          onPress={handleShare}
          style={styles.shareButton}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={t('accessibility.shareHexagram')}
        >
          <Ionicons name="share-outline" size={22} color={dynamicTheme.colors.goldPrimary} />
        </TouchableOpacity>
      </View>

      <View style={[styles.scrollContainer, { paddingTop: topInset }]}>

        <ScrollView
          ref={scrollViewRef}
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
        {/* Title - Number above visual */}
        <View style={styles.titleContainer}>
          <Text style={styles.number}>{hexagramNumber}</Text>
        </View>

        {/* Hexagram Visual */}
        <View style={styles.visualContainer}>
          <HexagramVisual hexagramNumber={hexagramNumber} size="large" />
        </View>

        {/* Name and Chinese */}
        <View style={styles.nameContainer} onLayout={handleNameContainerLayout}>
          <Text style={styles.name}>{hexagram.name}</Text>
          <Text style={styles.chinese}>{hexagram.chinese} · {hexagram.pinyin}</Text>
        </View>

        {/* Trigrams */}
        {trigrams && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('hexagramDetail.structure')}</Text>
            <View style={styles.trigramsContainer}>
              <View style={styles.trigramCard}>
                <Text style={styles.trigramLabel}>{t('hexagramDetail.upper')}</Text>
                <Text style={styles.trigramSymbol}>{trigrams.upper.symbol}</Text>
                <Text style={styles.trigramName}>{t(`learning.trigram${trigrams.upper.key[0].toUpperCase()}${trigrams.upper.key.slice(1)}`)}</Text>
                <Text style={styles.trigramAttribute}>{t(`learning.trigramAttr${trigrams.upper.key[0].toUpperCase()}${trigrams.upper.key.slice(1)}`)}</Text>
              </View>
              <View style={styles.trigramCard}>
                <Text style={styles.trigramLabel}>{t('hexagramDetail.lower')}</Text>
                <Text style={styles.trigramSymbol}>{trigrams.lower.symbol}</Text>
                <Text style={styles.trigramName}>{t(`learning.trigram${trigrams.lower.key[0].toUpperCase()}${trigrams.lower.key.slice(1)}`)}</Text>
                <Text style={styles.trigramAttribute}>{t(`learning.trigramAttr${trigrams.lower.key[0].toUpperCase()}${trigrams.lower.key.slice(1)}`)}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Judgment */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('hexagramDetail.theJudgment')}</Text>
          <Text style={styles.primaryText}>{hexagram.judgment}</Text>
          {hexagram.judgmentComm && (
            <Text style={styles.commentary}>{hexagram.judgmentComm}</Text>
          )}
        </View>

        {/* Image */}
        {hexagram.image && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('hexagramDetail.theImage')}</Text>
            <Text style={styles.primaryText}>{hexagram.image}</Text>
            {hexagram.imageComm && (
              <Text style={styles.commentary}>{hexagram.imageComm}</Text>
            )}
          </View>
        )}

        {/* Lines */}
        {linesArray.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('hexagramDetail.theLines')}</Text>
            {linesArray.map((line) => (
              <View key={line.position} style={styles.lineCard}>
                <Text style={styles.lineNumber}>{t('hexagramDetail.line', { position: line.position })}</Text>
                <Text style={styles.linePrimaryText}>{line.text}</Text>
                {line.commentary && (
                  <Text style={styles.lineCommentary}>{line.commentary}</Text>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Your Journey - Collapsible personal stats (only shown if user has encountered) */}
        {userReadings.length > 0 && (
        <View style={styles.journeySection}>
          <TouchableOpacity
            style={styles.journeyHeader}
            onPress={handleToggleJourney}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={journeyExpanded ? t('hexagramDetail.showLess') : t('hexagramDetail.showMore')}
            accessibilityState={{ expanded: journeyExpanded }}
          >
            <Text style={styles.journeySectionTitle}>{t('hexagramDetail.yourJourney')}</Text>
            <View style={styles.journeyToggle}>
              <Text style={styles.journeyToggleText}>
                {journeyExpanded ? t('hexagramDetail.showLess') : t('hexagramDetail.showMore')}
              </Text>
              <Ionicons 
                name={journeyExpanded ? 'chevron-up' : 'chevron-down'} 
                size={16} 
                color={dynamicTheme.colors.goldMuted} 
              />
            </View>
          </TouchableOpacity>

          {journeyExpanded && (
            <View style={styles.journeyContent}>
              <View style={styles.journeyStats}>
                {userReadings.length > 1 && (
                  <>
                    <View style={styles.journeyStat}>
                      <Text style={styles.journeyStatValue}>{userReadings.length}</Text>
                      <Text style={styles.journeyStatLabel}>{t('hexagramDetail.encounters')}</Text>
                    </View>
                    <View style={styles.journeyStat}>
                      <Text style={styles.journeyStatValue}>
                        {formatJourneyDate(userReadings[0].timestamp)}
                      </Text>
                      <Text style={styles.journeyStatLabel}>{t('hexagramDetail.mostRecent')}</Text>
                    </View>
                  </>
                )}
                <View style={[styles.journeyStat, userReadings.length === 1 && { flex: 0 }]}>
                  <Text style={styles.journeyStatValue}>
                    {formatJourneyDate(userReadings[userReadings.length - 1].timestamp)}
                  </Text>
                  <Text style={styles.journeyStatLabel}>
                    {userReadings.length === 1 ? t('hexagramDetail.firstEncountered') : t('hexagramDetail.firstTime')}
                  </Text>
                </View>
              </View>

              {/* List recent encounters */}
              <View style={styles.journeyList}>
                <Text style={styles.journeyListTitle}>{t('hexagramDetail.recentEncounters')}</Text>
                    {userReadings.slice(0, 5).map((reading) => (
                      <TouchableOpacity
                        key={reading.id}
                        style={styles.journeyItem}
                        onPress={() => {
                          haptics.selection();
                          navigation.navigate('ReadingDetail', {
                            readingId: reading.id,
                            hexagramNumber: reading.hexagramNumber,
                            changingLines: reading.changingLines,
                            futureHexagram: reading.futureHexagram,
                            lines: reading.lines,
                            initialNotes: reading.notes,
                          });
                        }}
                        activeOpacity={0.7}
                        accessibilityRole="button"
                        accessibilityLabel={reading.changingLines.length > 0 ? t('hexagramDetail.readingTransformsA11y', { date: formatJourneyDate(reading.timestamp), hexagram: reading.futureHexagram }) : t('hexagramDetail.readingFromA11y', { date: formatJourneyDate(reading.timestamp) })}
                      >
                        <Text style={styles.journeyItemDate}>
                          {formatJourneyDate(reading.timestamp)}
                        </Text>
                        {reading.changingLines.length > 0 && (
                          <View style={styles.journeyItemBadge}>
                            <View style={styles.changingDot} />
                            <Text style={styles.journeyItemBadgeText}>
                              → {reading.futureHexagram}
                            </Text>
                          </View>
                        )}
                        <Ionicons 
                          name="chevron-forward" 
                          size={14} 
                          color={dynamicTheme.colors.textTertiary} 
                        />
                      </TouchableOpacity>
                    ))}
                    {userReadings.length > 5 && (
                      <Text style={styles.journeyMoreText}>
                        {t('hexagramDetail.moreEncounters', { count: userReadings.length - 5 })}
                      </Text>
                    )}
                  </View>
            </View>
          )}
        </View>
        )}
      </ScrollView>
      </View>
    </View>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.relaxed,
  },
  loadingText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,
    marginTop: theme.spacing.default,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: theme.spacing.vast,
  },
  stickyHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    paddingHorizontal: theme.spacing.default,
    paddingVertical: theme.spacing.compact,
  },
  stickyHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.compact, // 8px
    marginLeft: 48, // Space for fixed back button
  },
  stickyTitleContainer: {
    flex: 1,
  },
  stickyName: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.goldPrimary,
    letterSpacing: theme.typography.letterSpacing.normal,
  },
  stickyChinese: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textSecondary,
  },
  stickyNumber: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.goldMuted,
    letterSpacing: theme.typography.letterSpacing.wider,
  },
  fixedBackContainer: {
    position: 'absolute',
    left: 0,
    zIndex: 150,
    paddingHorizontal: theme.spacing.default,
  },
  fixedShareContainer: {
    position: 'absolute',
    right: 0,
    zIndex: 150,
    paddingHorizontal: theme.spacing.default,
  },
  shareButton: {
    paddingHorizontal: theme.spacing.compact,
  },
  backButton: {
    paddingHorizontal: theme.spacing.compact,
  },
  backText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.headlineS,
    color: theme.colors.textTertiary,
    lineHeight: theme.typography.fontSize.headlineS,
  },
  titleContainer: {
    alignItems: 'center',
    paddingHorizontal: theme.spacing.relaxed,
    paddingTop: theme.spacing.relaxed,
    paddingBottom: theme.spacing.tight,
  },
  number: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.goldMuted,
    letterSpacing: theme.typography.letterSpacing.wider,
  },
  visualContainer: {
    alignItems: 'center',
    paddingTop: theme.spacing.compact,
    paddingBottom: theme.spacing.default,
  },
  nameContainer: {
    alignItems: 'center',
    paddingHorizontal: theme.spacing.relaxed,
    paddingBottom: theme.spacing.loose,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  name: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineM,
    color: theme.colors.goldPrimary,
    textAlign: 'center',
    marginBottom: theme.spacing.compact,
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  chinese: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineS,
    color: theme.colors.textTertiary,
  },
  trigramsContainer: {
    flexDirection: 'row',
    gap: theme.spacing.default,
  },
  trigramCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    padding: theme.spacing.default,
    alignItems: 'center',
  },
  trigramLabel: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wider,
    marginBottom: theme.spacing.compact,
  },
  trigramSymbol: {
    fontSize: 32,
    color: theme.colors.goldPrimary,
    marginBottom: theme.spacing.tight,
  },
  trigramName: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.goldLight,
    marginBottom: theme.spacing.tight,
  },
  trigramAttribute: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textTertiary,
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: theme.spacing.relaxed,
    paddingTop: theme.spacing.loose,
  },
  sectionTitle: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.goldMuted,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.widest,
    marginBottom: theme.spacing.default,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  primaryText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.textPrimary,
    lineHeight: theme.typography.fontSize.bodyL * theme.typography.lineHeight.relaxed,

  },
  commentary: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textSecondary,
    lineHeight: theme.typography.fontSize.bodyS * theme.typography.lineHeight.relaxed,
    marginTop: theme.spacing.compact,
  },
  lineCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    padding: theme.spacing.default,
    marginBottom: theme.spacing.compact,
  },
  lineNumber: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.goldMuted,
    marginBottom: theme.spacing.compact,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  linePrimaryText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textPrimary,
    lineHeight: theme.typography.fontSize.bodyM * theme.typography.lineHeight.relaxed,

  },
  lineCommentary: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textSecondary,
    lineHeight: theme.typography.fontSize.bodyS * theme.typography.lineHeight.relaxed,
    marginTop: theme.spacing.compact,
  },
  // Journey Section styles
  journeySection: {
    marginTop: theme.spacing.spacious,
    marginHorizontal: theme.spacing.relaxed,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.relaxed,
  },
  journeyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  journeySectionTitle: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wider,
  },
  journeyToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.tight,
  },
  journeyToggleText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.goldMuted,
  },
  journeyContent: {
    marginTop: theme.spacing.default,
  },
  journeyEmpty: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textTertiary,
    textAlign: 'center',
    paddingVertical: theme.spacing.relaxed,
  },
  journeyStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.relaxed,
  },
  journeyStat: {
    flex: 1,
    alignItems: 'center',
  },
  journeyStatValue: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.goldPrimary,
    marginBottom: 2,
  },
  journeyStatLabel: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textTertiary,
  },
  journeyList: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.medium,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
  },
  journeyListTitle: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wider,
    padding: theme.spacing.compact,
    paddingBottom: 0,
  },
  journeyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.compact,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  journeyItemDate: {
    flex: 1,
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textSecondary,
  },
  journeyItemBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: theme.spacing.compact,
    gap: 4,
  },
  changingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.goldPrimary,
  },
  journeyItemBadgeText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.goldMuted,
  },
  journeyMoreText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textTertiary,
    textAlign: 'center',
    padding: theme.spacing.compact,
  },
});
