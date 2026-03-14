import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ActivityIndicator, useWindowDimensions, LayoutAnimation, UIManager } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList, RootStackNavigationProp } from '../../types/navigation';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { haptics } from '../../design/haptics';
import { HexagramVisual } from '../../components/hexagram/HexagramVisual';
import { getHexagramFullData, type HexagramFullData } from '../../lib/hexagram-loader';
import { getHexagramTrigrams } from '../../lib/hexagram-lookup';
import { updateReadingNotes, updateReadingInterpretation, getReadingById } from '../../lib/storage';
import { formatFullDateTime } from '../../lib/time';
import { logger } from '../../utils/logger';
import { validateNotes, sanitizeNotes } from '../../utils/validation';
import { shareReading } from '../../components/ui/ContextMenuWrapper';
import { useAuth } from '../../contexts/AuthContext';
import { useOracleUsage } from '../../hooks/useOracleUsage';
import { OracleExperience } from '../../components/oracle/OracleExperience';
import { parseOracleResponse } from '../../utils/parseOracleResponse';
import { getQuickMeaningsSync, preloadQuickMeanings } from '../../lib/hexagram-loader';

// Enable LayoutAnimation on Android.
// NOTE: This app is iOS-first. Android LayoutAnimation is experimental and may
// need additional testing for edge cases (e.g., overlapping animations, list re-renders).
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type ReadingDetailRouteProp = RouteProp<RootStackParamList, 'ReadingDetail'>;

export default function ReadingDetailScreen() {
  const { t } = useTranslation();
  const { theme: dynamicTheme } = useTheme();
  const route = useRoute<ReadingDetailRouteProp>();
  const navigation = useNavigation<RootStackNavigationProp>();
  const { readingId, initialNotes, timestamp: initialTimestamp, question: initialQuestion } = route.params;

  // Resolved reading params — from route.params or loaded from DB (deep link)
  const [hexagramNumber, setHexagramNumber] = useState<number | undefined>(route.params.hexagramNumber);
  const [changingLines, setChangingLines] = useState<number[]>(route.params.changingLines ?? []);
  const [futureHexagram, setFutureHexagram] = useState<number | null | undefined>(route.params.futureHexagram);

  const [hexagram, setHexagram] = useState<HexagramFullData | null>(null);
  const [futureHex, setFutureHex] = useState<HexagramFullData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const trigrams = hexagramNumber ? getHexagramTrigrams(hexagramNumber) : null;

  const [notes, setNotes] = useState(initialNotes || '');
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [timestamp, setTimestamp] = useState<number | null>(initialTimestamp || null);
  const [question, setQuestion] = useState<string | undefined>(initialQuestion);
  const scrollViewRef = useRef<ScrollView>(null);

  // Preview / Deep Reading state
  const [showDeepReading, setShowDeepReading] = useState(false);

  // Oracle state
  const { isAuthenticated } = useAuth();
  const [aiInterpretation, setAiInterpretation] = useState<string | null>(null);
  const [showOracleExperience, setShowOracleExperience] = useState(false);
  const { canUseOracle, dailyLimit, isPremium, incrementUsage, remainingUses } = useOracleUsage();

  // Load reading from DB — resolves missing params for deep links + loads AI interpretation
  useEffect(() => {
    getReadingById(readingId).then(reading => {
      if (reading) {
        // Deep link case: fill in missing params from DB
        if (!hexagramNumber) {
          setHexagramNumber(reading.hexagramNumber);
          setChangingLines(reading.changingLines);
          setFutureHexagram(reading.futureHexagram);
        }
        if (!timestamp) setTimestamp(reading.timestamp);
        if (!question && reading.question) setQuestion(reading.question);
        if (!notes && reading.notes) setNotes(reading.notes);
        if (reading.aiInterpretation) {
          setAiInterpretation(reading.aiInterpretation);
        }
      }
    }).catch((error) => {
      logger.error('Error loading reading data:', error);
    });
  }, [readingId]);

  // Load hexagram full data + quick meanings once hexagramNumber is resolved
  useEffect(() => {
    if (!hexagramNumber) return;
    const loadData = async () => {
      setIsLoading(true);
      const [present, future] = await Promise.all([
        getHexagramFullData(hexagramNumber),
        futureHexagram ? getHexagramFullData(futureHexagram) : null,
        preloadQuickMeanings(),
      ]);
      setHexagram(present || null);
      setFutureHex(future || null);
      setIsLoading(false);
    };
    loadData();
  }, [hexagramNumber, futureHexagram]);

  const handleClose = () => {
    haptics.selection();
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      // Deep link cold start: no screen behind this modal — go to main tabs
      navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
    }
  };

  // Handle Oracle experience completion
  const handleOracleComplete = useCallback(async (interpretation: string) => {
    setAiInterpretation(interpretation);
    // Save to database
    await updateReadingInterpretation(readingId, interpretation);
    // Increment usage for free users
    await incrementUsage();
  }, [readingId, incrementUsage]);

  // Open Oracle experience
  const handleConsultOracle = useCallback(() => {
    if (!isAuthenticated) {
      navigation.navigate('SignIn', { context: 'oracle' });
      return;
    }
    if (!canUseOracle && !aiInterpretation) return;
    setShowOracleExperience(true);
  }, [canUseOracle, aiInterpretation, isAuthenticated, navigation]);

  const handleShare = async () => {
    if (!hexagram || !hexagramNumber) return;
    await shareReading(
      hexagramNumber,
      hexagram.name,
      changingLines,
      futureHexagram ?? null,
      notes,
      timestamp || undefined
    );
  };

  const handleSaveNotes = async () => {
    // Validate and sanitize notes
    const validation = validateNotes(notes);
    if (!validation.isValid) {
      haptics.warning();
      // In a real app, you might show an alert here
      logger.warn('Notes validation failed:', validation.error);
      return;
    }

    const sanitizedNotes = sanitizeNotes(notes);

    try {
      await updateReadingNotes(readingId, sanitizedNotes);
      setNotes(sanitizedNotes); // Update local state with sanitized version
      haptics.success();
      setIsEditingNotes(false);
    } catch (error) {
      logger.error('Failed to save notes:', error);
      haptics.error();
    }
  };

  // Toggle deep reading with animation
  const handleToggleDeepReading = useCallback(() => {
    haptics.selection();
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowDeepReading(prev => !prev);
  }, []);

  // Convert lines object to array for rendering
  const linesArray = hexagram?.lines
    ? Object.entries(hexagram.lines).map(([position, lineData]) => ({
        position: Number(position),
        text: typeof lineData === 'string' ? lineData : lineData.text,
        commentary: typeof lineData === 'string' ? undefined : lineData.commentary,
        isChanging: changingLines.includes(Number(position)),
      }))
    : [];

  // Quick meanings for current and future hexagrams (locale-aware)
  const localizedQuickMeanings = getQuickMeaningsSync();
  const presentQuickMeaning = hexagramNumber ? localizedQuickMeanings[hexagramNumber] : undefined;
  const futureQuickMeaning = futureHexagram ? localizedQuickMeanings[futureHexagram] : undefined;

  // Memoized Oracle interpretation preview data
  const parsedSections = useMemo(() => {
    if (!aiInterpretation) return null;
    return parseOracleResponse(aiInterpretation);
  }, [aiInterpretation]);

  const mantraPreviewText = useMemo(() => {
    if (!parsedSections) return '';
    const essence = parsedSections.find(s => s.type === 'essence');
    return essence?.content || parsedSections[parsedSections.length - 1]?.content || '';
  }, [parsedSections]);

  const { height } = useWindowDimensions();
  const isSmallScreen = height < 700;
  const styles = useMemo(() => createStyles(dynamicTheme, isSmallScreen), [dynamicTheme, isSmallScreen]);

  // Loading state (includes deep link resolution)
  if (isLoading || !hexagram || !hexagramNumber) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={dynamicTheme.colors.goldPrimary} />
          <Text style={styles.loadingText}>{t('reading.unveiling')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  // After loading guard, hexagramNumber is guaranteed to be defined
  const resolvedHexagramNumber = hexagramNumber;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleClose} style={styles.backButton} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel={t('common.goBack')}>
            <Ionicons name="chevron-back" size={24} color={dynamicTheme.colors.goldPrimary} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>{t('reading.title')}</Text>
            {timestamp && (
              <Text style={styles.timestamp}>{formatFullDateTime(timestamp)}</Text>
            )}
          </View>
          <TouchableOpacity onPress={handleShare} style={styles.backButton} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel={t('reading.shareA11y')}>
            <Ionicons name="share-outline" size={24} color={dynamicTheme.colors.goldPrimary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          ref={scrollViewRef}
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >

          {/* ===== PREVIEW LEVEL ===== */}

          {/* Present Hexagram */}
          <View style={styles.hexagramSection}>
            <Text style={styles.sectionLabel}>{t('reading.presentSituation')}</Text>
            <Text style={styles.hexagramNumber}>{resolvedHexagramNumber}</Text>
            <View style={styles.visualContainer}>
              <HexagramVisual
                hexagramNumber={resolvedHexagramNumber}
                size="large"
                changingLines={changingLines}
                showChangingDots={changingLines && changingLines.length > 0}
              />
            </View>
            <Text style={styles.hexagramName}>{hexagram.name}</Text>
            <Text style={styles.hexagramChinese}>{hexagram.chinese} · {hexagram.pinyin}</Text>
          </View>

          {/* Quick Meaning */}
          {presentQuickMeaning && (
            <View style={styles.quickMeaningSection}>
              <Text style={styles.quickMeaningText}>
                {presentQuickMeaning.hexagram}
              </Text>
            </View>
          )}

          {/* Lines in Motion (Preview — quick line meanings only) */}
          {changingLines.length > 0 && presentQuickMeaning && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('reading.linesInMotion')}</Text>
              {changingLines
                .sort((a, b) => a - b)
                .map((lineNum) => {
                  const quickLineMeaning = presentQuickMeaning.lines[lineNum - 1];
                  return (
                    <View key={lineNum} style={styles.changingLineCard}>
                      <View style={styles.changingLineHeader}>
                        <Text style={styles.changingLineNumber}>{t('reading.lineNumber', { number: lineNum })}</Text>
                        <View style={styles.changingBadge}>
                          <Text style={styles.changingBadgeText}>{t('reading.changing')}</Text>
                        </View>
                      </View>
                      {quickLineMeaning && (
                        <Text style={styles.quickLineMeaningText}>
                          {quickLineMeaning}
                        </Text>
                      )}
                    </View>
                  );
                })}
            </View>
          )}

          {/* Evolves Into (Preview — quick meaning of future hexagram) */}
          {futureHex && futureHexagram && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('reading.evolvesInto')}</Text>
              <View style={styles.futureContainer}>
                <Text style={styles.futureNumber}>{futureHexagram}</Text>
                <View style={styles.futureVisualContainer}>
                  <HexagramVisual
                    hexagramNumber={futureHexagram}
                    size="medium"
                  />
                </View>
                <Text style={styles.futureName}>{futureHex.name}</Text>
                <Text style={styles.futureChinese}>{futureHex.chinese} · {futureHex.pinyin}</Text>
              </View>
              {futureQuickMeaning && (
                <Text style={styles.futureQuickMeaning}>
                  {futureQuickMeaning.hexagram}
                </Text>
              )}
            </View>
          )}

          {/* ===== GO DEEPER BUTTON ===== */}
          <View style={styles.goDeeper}>
            <TouchableOpacity
              style={showDeepReading ? styles.goDeeperButtonActive : styles.goDeeperButton}
              onPress={handleToggleDeepReading}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={showDeepReading ? t('reading.collapseA11y') : t('reading.classicalSubtext')}
            >
              <Ionicons
                name={showDeepReading ? 'chevron-up' : 'book-outline'}
                size={showDeepReading ? 16 : 18}
                color={dynamicTheme.colors.goldMuted}
              />
              {showDeepReading ? (
                <Text style={styles.goDeeperTextActive}>
                  {t('reading.hideClassical')}
                </Text>
              ) : (
                <View style={styles.goDeeperTextGroup}>
                  <Text style={styles.goDeeperText}>{t('reading.goDeeper')}</Text>
                  <Text style={styles.goDeeperSubtext}>{t('reading.classicalSubtext')}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* ===== DEEP READING LEVEL ===== */}
          {showDeepReading && (
            <View>
              {/* Trigrams */}
              {trigrams && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>{t('reading.structure')}</Text>
                  <View style={styles.trigramsContainer}>
                    <View style={styles.trigramCard}>
                      <Text style={styles.trigramLabel}>{t('reading.upper')}</Text>
                      <Text style={styles.trigramSymbol}>{trigrams.upper.symbol}</Text>
                      <Text style={styles.trigramName}>{t(`learning.trigram${trigrams.upper.key[0].toUpperCase()}${trigrams.upper.key.slice(1)}`)}</Text>
                    </View>
                    <View style={styles.trigramCard}>
                      <Text style={styles.trigramLabel}>{t('reading.lower')}</Text>
                      <Text style={styles.trigramSymbol}>{trigrams.lower.symbol}</Text>
                      <Text style={styles.trigramName}>{t(`learning.trigram${trigrams.lower.key[0].toUpperCase()}${trigrams.lower.key.slice(1)}`)}</Text>
                    </View>
                  </View>
                </View>
              )}

              {/* Judgment */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{t('reading.judgment')}</Text>
                <Text style={styles.primaryText}>{hexagram.judgment}</Text>
                {hexagram.judgmentComm && (
                  <Text style={styles.commentary}>{hexagram.judgmentComm}</Text>
                )}
              </View>

              {/* Image */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{t('reading.image')}</Text>
                <Text style={styles.primaryText}>{hexagram.image}</Text>
                {hexagram.imageComm && (
                  <Text style={styles.commentary}>{hexagram.imageComm}</Text>
                )}
              </View>

              {/* Full Line Texts */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{t('reading.lines')}</Text>
                {linesArray.map((line) => (
                  <View
                    key={line.position}
                    style={[
                      styles.deepLineCard,
                      line.isChanging && styles.deepLineCardChanging,
                    ]}
                  >
                    <View style={styles.deepLineHeader}>
                      <Text style={styles.deepLineNumber}>{t('reading.lineNumber', { number: line.position })}</Text>
                      {line.isChanging && (
                        <View style={styles.changingBadge}>
                          <Text style={styles.changingBadgeText}>{t('reading.changing')}</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.linePrimaryText}>{line.text}</Text>
                    {line.commentary && (
                      <Text style={styles.lineCommentary}>{line.commentary}</Text>
                    )}
                  </View>
                ))}
              </View>

              {/* Collapse link at bottom of deep section */}
              <TouchableOpacity
                style={styles.collapseLink}
                onPress={handleToggleDeepReading}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={t('reading.collapseA11y')}
              >
                <Ionicons name="chevron-up" size={14} color={dynamicTheme.colors.textTertiary} />
                <Text style={styles.collapseLinkText}>{t('reading.hideClassical')}</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ===== ORACLE INTERPRETATION ===== */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('reading.oracleInterpretation')}</Text>

            {/* Show user's question if exists */}
            {question && (
              <View style={styles.questionDisplay}>
                <Text style={styles.questionLabel}>{t('reading.yourQuestion')}</Text>
                <Text style={styles.questionText}>"{question}"</Text>
              </View>
            )}

            {/* Show interpretation preview or consult button */}
            {aiInterpretation ? (
              <>
                <TouchableOpacity
                  style={styles.interpretationPreview}
                  onPress={handleConsultOracle}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel={t('accessibility.viewFullInterpretation')}
                >
                  <View style={styles.interpretationPreviewHeader}>
                    <Ionicons name="sparkles" size={18} color={dynamicTheme.colors.goldPrimary} />
                    <Text style={styles.interpretationPreviewTitle}>{t('reading.oracleResponse')}</Text>
                  </View>
                  <Text style={styles.interpretationMantraText}>
                    "{mantraPreviewText}"
                  </Text>
                  <Text style={styles.viewFullText}>{t('reading.tapToView')}</Text>
                </TouchableOpacity>
                <Text style={styles.aiDisclaimer}>{t('reading.aiDisclaimer')}</Text>
              </>
            ) : canUseOracle ? (
              <View style={styles.oraclePrompt}>
                <Text style={styles.oraclePromptText}>
                  {t('reading.oraclePrompt')}
                </Text>
                <TouchableOpacity
                  style={styles.consultButton}
                  onPress={handleConsultOracle}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel={t('reading.consultOracle')}
                >
                  <Ionicons name="sparkles" size={20} color={dynamicTheme.colors.background} />
                  <Text style={styles.consultButtonText}>{t('reading.consultOracle')}</Text>
                </TouchableOpacity>
                {!isPremium && (
                  <Text style={styles.usageText}>
                    {t('reading.remainingUses', { remaining: remainingUses, limit: dailyLimit })}
                  </Text>
                )}
              </View>
            ) : (
              <View style={styles.oracleLimitReached}>
                <Text style={styles.limitReachedTitle}>{t('reading.dailyLimitTitle')}</Text>
                <Text style={styles.limitReachedText}>
                  {t('reading.dailyLimitMsg', { limit: dailyLimit })}
                </Text>
                <TouchableOpacity
                  style={styles.upgradeButton}
                  onPress={() => navigation.navigate('Premium')}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel={t('reading.unlockUnlimited')}
                >
                  <Text style={styles.upgradeButtonText} numberOfLines={1} adjustsFontSizeToFit>{t('reading.unlockUnlimited')}</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Oracle Experience Modal */}
          {hexagram && (
            <OracleExperience
              visible={showOracleExperience}
              hexagramNumber={resolvedHexagramNumber}
              hexagramName={hexagram.name}
              hexagramImage={hexagram.image}
              hexagramLines={hexagram.lines as { [key: number]: { text: string } }}
              changingLines={changingLines}
              futureHexagramNumber={futureHexagram ?? null}
              futureHexagramName={futureHex?.name || null}
              question={question}
              existingInterpretation={aiInterpretation}
              onComplete={handleOracleComplete}
              onDismiss={() => setShowOracleExperience(false)}
            />
          )}

          {/* Notes */}
          <View style={styles.section}>
            <View style={styles.notesHeader}>
              <Text style={styles.sectionTitle}>{t('reading.reflections')}</Text>
              {!isEditingNotes && (
                <TouchableOpacity
                  onPress={() => setIsEditingNotes(true)}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel={notes ? t('common.edit') : t('reading.addNotes')}
                >
                  <Text style={styles.editButton}>
                    {notes ? t('common.edit') : t('reading.addNotes')}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {isEditingNotes ? (
              <View
                style={styles.notesEdit}
                onLayout={() => {
                  // Scroll to notes section when keyboard appears
                  setTimeout(() => {
                    scrollViewRef.current?.scrollToEnd({ animated: true });
                  }, 100);
                }}
              >
                <TextInput
                  style={styles.notesInput}
                  value={notes}
                  onChangeText={setNotes}
                  placeholder={t('reading.notesPlaceholder')}
                  placeholderTextColor={dynamicTheme.colors.textSecondary}
                  multiline
                  autoFocus
                  accessibilityLabel={t('reading.notesA11y')}
                  onFocus={() => {
                    setTimeout(() => {
                      scrollViewRef.current?.scrollToEnd({ animated: true });
                    }, 300);
                  }}
                />
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleSaveNotes}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel={t('accessibility.saveNotes')}
                >
                  <Text style={styles.saveButtonText}>{t('common.save')}</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.notesDisplay}>
                {notes ? (
                  <Text style={styles.notesText}>{notes}</Text>
                ) : (
                  <Text style={styles.notesPlaceholder}>
                    {t('reading.notesHint')}
                  </Text>
                )}
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme, isSmallScreen: boolean) => StyleSheet.create({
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
  keyboardAvoid: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: theme.spacing.vast,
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
  headerTitle: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineM,
    color: theme.colors.goldPrimary,
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  timestamp: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  // No borderBottom here — the quickMeaningSection below provides the visual separator.
  // All 64 hexagrams have a quickMeaning defined, so the border is always present.
  hexagramSection: {
    alignItems: 'center',
    paddingHorizontal: theme.spacing.relaxed,
    paddingTop: theme.spacing.relaxed,
    paddingBottom: theme.spacing.loose,
  },
  sectionLabel: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.widest,
    marginBottom: theme.spacing.default,
  },
  hexagramNumber: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.goldMuted,
    letterSpacing: theme.typography.letterSpacing.wider,
    marginBottom: theme.spacing.relaxed,
  },
  visualContainer: {
    marginBottom: theme.spacing.default,
  },
  hexagramName: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: isSmallScreen ? theme.typography.fontSize.headlineM : theme.typography.fontSize.headlineL,
    color: theme.colors.goldPrimary,
    textAlign: 'center',
    alignSelf: 'stretch',
    marginBottom: theme.spacing.compact,
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  hexagramChinese: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineS,
    color: theme.colors.textTertiary,
  },

  // === Quick Meaning (the heart of the Preview) ===
  quickMeaningSection: {
    paddingHorizontal: theme.spacing.relaxed,
    paddingTop: theme.spacing.relaxed,
    paddingBottom: theme.spacing.loose,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  quickMeaningText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.textPrimary,
    lineHeight: theme.typography.fontSize.bodyL * theme.typography.lineHeight.loose,

    textAlign: 'center',
  },

  // === Quick Line Meaning (in Lines in Motion cards) ===
  quickLineMeaningText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textPrimary,
    lineHeight: theme.typography.fontSize.bodyM * theme.typography.lineHeight.relaxed,

  },

  // === Future hexagram quick meaning ===
  futureQuickMeaning: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textSecondary,
    lineHeight: theme.typography.fontSize.bodyM * theme.typography.lineHeight.relaxed,

  },

  // === Go Deeper / Collapse ===
  goDeeper: {
    paddingHorizontal: theme.spacing.relaxed,
    paddingTop: theme.spacing.loose,
    paddingBottom: theme.spacing.compact,
    alignItems: 'center',
  },
  goDeeperButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.compact,
    paddingVertical: theme.spacing.default,
    paddingHorizontal: theme.spacing.relaxed,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    backgroundColor: theme.colors.surface,
    maxWidth: '100%',
    flexShrink: 1,
  },
  goDeeperButtonActive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.tight,
    paddingVertical: theme.spacing.compact,
    paddingHorizontal: theme.spacing.default,
  },
  goDeeperTextGroup: {
    flexShrink: 1,
  },
  goDeeperText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.goldMuted,
    fontWeight: theme.typography.fontWeight.semibold,
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  goDeeperTextActive: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.textTertiary,
  },
  goDeeperSubtext: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.textTertiary,
  },
  collapseLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.tight,
    paddingVertical: theme.spacing.default,
    marginTop: theme.spacing.compact,
  },
  collapseLinkText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.textTertiary,
  },

  // === Deep Reading: Line cards ===
  deepLineCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    padding: theme.spacing.default,
    marginBottom: theme.spacing.compact,
  },
  deepLineCardChanging: {
    borderColor: theme.colors.goldMuted,
  },
  deepLineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.compact,
  },
  deepLineNumber: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.goldPrimary,
    fontWeight: theme.typography.fontWeight.semibold,
  },

  // === Shared section styles ===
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
  },
  // Primary text - the "voice of the oracle" (serif, italic, prominent)
  primaryText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.textPrimary,
    lineHeight: theme.typography.fontSize.bodyL * theme.typography.lineHeight.relaxed,

  },
  // Commentary - scholarly explanation (sans-serif, muted, smaller, no border)
  commentary: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textSecondary,
    lineHeight: theme.typography.fontSize.bodyS * theme.typography.lineHeight.relaxed,
    marginTop: theme.spacing.compact,
  },
  changingLineCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.goldMuted,
    borderRadius: theme.radius.medium,
    padding: theme.spacing.default,
    marginBottom: theme.spacing.compact,
  },
  changingLineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.compact,
  },
  changingLineNumber: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.goldPrimary,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  changingBadge: {
    backgroundColor: theme.colors.goldPrimary,
    paddingHorizontal: theme.spacing.tight,
    paddingVertical: 2,
    borderRadius: theme.radius.subtle,
  },
  changingBadgeText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.background,
    fontWeight: theme.typography.fontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  // Line primary text - oracle voice within card
  linePrimaryText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textPrimary,
    lineHeight: theme.typography.fontSize.bodyM * theme.typography.lineHeight.relaxed,

  },
  // Line commentary - explanation within card (no border)
  lineCommentary: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textSecondary,
    lineHeight: theme.typography.fontSize.bodyS * theme.typography.lineHeight.relaxed,
    marginTop: theme.spacing.compact,
  },
  futureContainer: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    padding: theme.spacing.relaxed,
    alignItems: 'center',
    marginBottom: theme.spacing.default,
  },
  futureNumber: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.goldMuted,
    marginBottom: theme.spacing.default,
  },
  futureVisualContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.default,
  },
  futureName: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.goldPrimary,
    textAlign: 'center',
    marginBottom: theme.spacing.tight / 2,
  },
  futureChinese: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,
    textAlign: 'center',
  },
  notesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.default,
  },
  editButton: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.goldMuted,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  notesEdit: {
    gap: theme.spacing.default,
  },
  notesInput: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    padding: theme.spacing.default,
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textPrimary,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  saveButton: {
    backgroundColor: theme.colors.goldPrimary,
    paddingVertical: theme.spacing.default,
    borderRadius: theme.radius.medium,
    alignItems: 'center',
  },
  saveButtonText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.background,
    fontWeight: theme.typography.fontWeight.semibold,
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  notesDisplay: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    padding: theme.spacing.default,
    minHeight: 80,
  },
  notesText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textPrimary,
    lineHeight: theme.typography.fontSize.bodyM * theme.typography.lineHeight.relaxed,
  },
  notesPlaceholder: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textSecondary,

  },
  // Oracle styles
  questionDisplay: {
    marginBottom: theme.spacing.default,
  },
  questionLabel: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wider,
    marginBottom: theme.spacing.tight,
  },
  questionText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textSecondary,

  },
  interpretationPreview: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.goldMuted,
    borderRadius: theme.radius.medium,
    padding: theme.spacing.relaxed,
  },
  interpretationPreviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.compact,
    marginBottom: theme.spacing.compact,
  },
  interpretationPreviewTitle: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.goldPrimary,
    fontWeight: theme.typography.fontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wider,
  },
  interpretationMantraText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.goldLight,
    lineHeight: theme.typography.fontSize.bodyM * theme.typography.lineHeight.relaxed,

    textAlign: 'center',
  },
  viewFullText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.goldMuted,
    marginTop: theme.spacing.default,
    textAlign: 'center',
  },
  aiDisclaimer: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textTertiary,
    marginTop: theme.spacing.tight,
    textAlign: 'center',
    opacity: 0.6,
  },
  oraclePrompt: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    padding: theme.spacing.relaxed,
    alignItems: 'center',
    gap: theme.spacing.default,
  },
  oraclePromptText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,
    textAlign: 'center',
    lineHeight: theme.typography.fontSize.bodyM * theme.typography.lineHeight.relaxed,
  },
  consultButton: {
    backgroundColor: theme.colors.goldPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.compact,
    paddingVertical: theme.spacing.default,
    paddingHorizontal: theme.spacing.relaxed,
    borderRadius: theme.radius.medium,
  },
  consultButtonText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.background,
    fontWeight: theme.typography.fontWeight.semibold,
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  usageText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.textSecondary,
  },
  oracleLimitReached: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    padding: theme.spacing.relaxed,
    alignItems: 'center',
    gap: theme.spacing.default,
  },
  limitReachedTitle: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.goldPrimary,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  limitReachedText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,
    textAlign: 'center',
  },
  upgradeButton: {
    backgroundColor: theme.colors.goldPrimary,
    paddingVertical: theme.spacing.default,
    paddingHorizontal: theme.spacing.relaxed,
    borderRadius: theme.radius.medium,
  },
  upgradeButtonText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.background,
    fontWeight: theme.typography.fontWeight.semibold,
    letterSpacing: theme.typography.letterSpacing.wide,
  },
});
