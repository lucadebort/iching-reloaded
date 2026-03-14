/**
 * OracleExperience - Immersive fullscreen Oracle interpretation experience
 * Features magical ink-reveal text animation and mystical atmosphere
 * Uses React Native's built-in Animated API for Expo Go compatibility
 */

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Animated,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../types/navigation';

import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { withOpacity } from '../../design/theme';
import { haptics } from '../../design/haptics';
import { HexagramVisual } from '../hexagram/HexagramVisual';
import { animationSync } from '../../utils/animationSync';
import { OracleBackground } from './OracleBackground';
import { parseOracleResponse, OracleSection, OracleSectionType } from '../../utils/parseOracleResponse';
import { getOracleInterpretation, formatChangingLinesText } from '../../services/oracle-api';
import { logger } from '../../utils/logger';
import { getHexagramSummary } from '../../lib/hexagram-loader';


type OracleState = 'entering' | 'contemplating' | 'revealing' | 'complete' | 'error';

interface OracleExperienceProps {
  visible: boolean;
  hexagramNumber: number;
  hexagramName: string;
  hexagramImage: string;
  hexagramLines?: { [key: number]: { text: string } };
  changingLines: number[];
  futureHexagramNumber: number | null;
  futureHexagramName: string | null;
  question?: string;
  existingInterpretation?: string | null;
  onComplete: (interpretation: string) => void;
  onDismiss: () => void;
}

export function OracleExperience({
  visible,
  hexagramNumber,
  hexagramName,
  hexagramImage,
  hexagramLines,
  changingLines,
  futureHexagramNumber,
  futureHexagramName,
  question,
  existingInterpretation,
  onComplete,
  onDismiss,
}: OracleExperienceProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { isAuthenticated } = useAuth();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [state, setState] = useState<OracleState>('entering');
  const [interpretation, setInterpretation] = useState<string | null>(existingInterpretation || null);
  const [sections, setSections] = useState<OracleSection[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [sectionComplete, setSectionComplete] = useState<boolean[]>([]);

  // Animation values (using RN Animated API)
  const translateY = useRef(new Animated.Value(0)).current;
  const modalOpacity = useRef(new Animated.Value(0)).current;
  const hexagramScale = useRef(new Animated.Value(0.8)).current;
  const hexagramGlow = useRef(new Animated.Value(0)).current;
  const closeButtonOpacity = useRef(new Animated.Value(0)).current;

  const scrollViewRef = useRef<ScrollView>(null);
  const glowAnimationRef = useRef<Animated.CompositeAnimation | null>(null);

  // Get hexagram data
  const currentHexagramData = getHexagramSummary(hexagramNumber);
  const futureHexagramData = futureHexagramNumber ? getHexagramSummary(futureHexagramNumber) : null;
  const hasTransition = changingLines.length > 0 && futureHexagramData;
  const animatedValue = animationSync.getAnimatedValue();

  // Reset state when modal opens
  useEffect(() => {
    if (visible) {
      // Reset animation to start from current hexagram
      animationSync.reset();
      haptics.medium();
      translateY.setValue(0);

      if (existingInterpretation) {
        // Skip to complete state immediately for existing interpretations
        setInterpretation(existingInterpretation);
        const parsedSections = parseOracleResponse(existingInterpretation);
        setSections(parsedSections);
        setSectionComplete(parsedSections.map(() => true));
        setState('complete');

        // Quick entrance (200-300ms per motion guidelines)
        Animated.parallel([
          Animated.timing(modalOpacity, {
            toValue: 1,
            duration: 250,
            useNativeDriver: true,
          }),
          Animated.spring(hexagramScale, {
            toValue: 1,
            tension: 80,
            friction: 10,
            useNativeDriver: true,
          }),
          Animated.timing(closeButtonOpacity, {
            toValue: 1,
            duration: 250,
            useNativeDriver: true,
          }),
        ]).start();
      } else {
        // Start fresh animation sequence
        setState('entering');
        setInterpretation(null);
        setSections([]);
        setSectionComplete([]);
        setError(null);

        // Entrance animation - faster, more responsive (200-300ms)
        Animated.parallel([
          Animated.timing(modalOpacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.delay(100),
            Animated.spring(hexagramScale, {
              toValue: 1,
              tension: 80,
              friction: 10,
              useNativeDriver: true,
            }),
          ]),
          // Show close button with slight delay but always visible
          Animated.sequence([
            Animated.delay(200),
            Animated.timing(closeButtonOpacity, {
              toValue: 0.6, // Subtle at first
              duration: 200,
              useNativeDriver: true,
            }),
          ]),
        ]).start();

        // Transition to contemplating after entrance (faster)
        setTimeout(() => {
          setState('contemplating');
          startContemplating();
        }, 400);
      }
    } else {
      // Reset when closing
      modalOpacity.setValue(0);
      hexagramScale.setValue(0.8);
      hexagramGlow.setValue(0);
      closeButtonOpacity.setValue(0);
      if (glowAnimationRef.current) {
        glowAnimationRef.current.stop();
      }
    }
  }, [visible, existingInterpretation]);

  // Start contemplating - fetch interpretation
  const startContemplating = useCallback(async () => {
    // Gate: require authentication before calling the Oracle
    if (!isAuthenticated) {
      setError(t('oracleExperience.authError'));
      setState('error');
      return;
    }

    // Pulse animation while waiting
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(hexagramGlow, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(hexagramGlow, {
          toValue: 0.3,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    glowAnimationRef.current = pulseAnimation;
    pulseAnimation.start();

    try {
      const changingLinesText = formatChangingLinesText(changingLines, hexagramLines);

      const result = await getOracleInterpretation({
        question: question || '',
        hexagramName,
        hexagramImage,
        changingLinesText,
        futureHexagramName,
      });

      setInterpretation(result);
      const parsedSections = parseOracleResponse(result);
      setSections(parsedSections);
      setSectionComplete(parsedSections.map(() => true));

      // Stop glow pulse
      if (glowAnimationRef.current) {
        glowAnimationRef.current.stop();
      }
      Animated.timing(hexagramGlow, {
        toValue: 0.5,
        duration: 500,
        useNativeDriver: true,
      }).start();

      // Immediately complete since we removed animations
      setState('complete');
      Animated.timing(closeButtonOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
      haptics.success();
      onComplete(result);

    } catch (err) {
      logger.error('Oracle fetch error:', err);
      setError(err instanceof Error ? err.message : t('errors.oracleConsultFailed'));
      setState('error');
      if (glowAnimationRef.current) {
        glowAnimationRef.current.stop();
      }
      Animated.timing(hexagramGlow, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [hexagramName, hexagramImage, hexagramLines, changingLines, futureHexagramName, question, isAuthenticated]);

  // Handle section completion
  const handleDismiss = () => {
    onDismiss();
  };

  const handleClose = () => {
    haptics.selection();
    Animated.timing(modalOpacity, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      handleDismiss();
    });
  };

  const handleRetry = () => {
    haptics.selection();
    setError(null);
    setState('contemplating');
    startContemplating();
  };

  // Auto-retry when auth becomes available while in error state
  useEffect(() => {
    if (visible && state === 'error' && isAuthenticated && error?.includes('sign in')) {
      handleRetry();
    }
  }, [isAuthenticated]);

  const styles = useMemo(() => createStyles(theme), [theme]);

  // Animation interpolations for transformation
  const currentOpacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });

  const futureOpacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const currentTranslateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20],
  });

  const futureTranslateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [20, 0],
  });

  return (
    <Modal
      visible={visible}
      animationType="none"
      presentationStyle="overFullScreen"
      statusBarTranslucent
      transparent={false}
    >
      <Animated.View
        style={[
          styles.container,
          {
            transform: [{ translateY }],
            opacity: modalOpacity,
          }
        ]}
      >
        <OracleBackground>
          <SafeAreaView style={styles.safeArea} edges={['bottom']}>
            {/* Fixed header: back button + hexagram */}
            <View style={[styles.fixedHeader, { paddingTop: insets.top }]}>
              <Animated.View style={[styles.backButtonRow, { opacity: closeButtonOpacity }]}>
                <TouchableOpacity
                  style={styles.backButton}
                  onPress={handleClose}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel={t('oracleExperience.closeA11y')}
                >
                  <Ionicons name="chevron-back" size={28} color={theme.colors.textPrimary} />
                </TouchableOpacity>
              </Animated.View>

              <Animated.View
                style={[
                  styles.hexagramSection,
                  { transform: [{ scale: hexagramScale }] },
                ]}
              >
                <View style={styles.hexagramInfo}>
                  {/* Row 1: Number */}
                  {hasTransition ? (
                    <View style={styles.animatedTextContainer}>
                      <Animated.View
                        style={[
                          styles.animatedRow,
                          {
                            opacity: currentOpacity,
                            transform: [{ translateX: currentTranslateX }],
                            position: 'absolute',
                            alignSelf: 'center',
                          }
                        ]}
                      >
                        <Text style={styles.hexagramNumber}>{hexagramNumber}</Text>
                        <Text style={styles.transitionArrow}> →</Text>
                      </Animated.View>
                      <Animated.Text
                        style={[
                          styles.hexagramNumber,
                          {
                            opacity: futureOpacity,
                            transform: [{ translateX: futureTranslateX }],
                          }
                        ]}
                      >
                        {futureHexagramNumber}
                      </Animated.Text>
                    </View>
                  ) : (
                    <Text style={styles.hexagramNumber}>{hexagramNumber}</Text>
                  )}

                  {/* Row 2: HexagramVisual */}
                  <HexagramVisual
                    hexagramNumber={hexagramNumber}
                    size="large"
                    changingLines={changingLines}
                    showChangingDots={changingLines.length > 0}
                    futureHexagramNumber={futureHexagramNumber || undefined}
                    animationProgress={changingLines.length > 0 && futureHexagramNumber ? animationSync.getAnimatedValue() : undefined}
                  />

                  {/* Row 3: Name */}
                  {hasTransition ? (
                    <View style={styles.animatedTextContainer}>
                      <Animated.Text
                        style={[
                          styles.hexagramName,
                          {
                            opacity: currentOpacity,
                            transform: [{ translateX: currentTranslateX }],
                            position: 'absolute',
                            left: 0,
                            right: 0,
                          }
                        ]}
                      >
                        {hexagramName}
                      </Animated.Text>
                      <Animated.Text
                        style={[
                          styles.hexagramName,
                          {
                            opacity: futureOpacity,
                            transform: [{ translateX: futureTranslateX }],
                          }
                        ]}
                      >
                        {futureHexagramName}
                      </Animated.Text>
                    </View>
                  ) : (
                    <Text style={styles.hexagramName}>{hexagramName}</Text>
                  )}

                  {/* Row 4: Chinese · Pinyin */}
                  {hasTransition ? (
                    <View style={styles.animatedTextContainer}>
                      <Animated.Text
                        style={[
                          styles.hexagramMeta,
                          {
                            opacity: currentOpacity,
                            transform: [{ translateX: currentTranslateX }],
                            position: 'absolute',
                            left: 0,
                            right: 0,
                          }
                        ]}
                      >
                        {currentHexagramData?.chinese} · {currentHexagramData?.pinyin}
                      </Animated.Text>
                      <Animated.Text
                        style={[
                          styles.hexagramMeta,
                          {
                            opacity: futureOpacity,
                            transform: [{ translateX: futureTranslateX }],
                          }
                        ]}
                      >
                        {futureHexagramData?.chinese} · {futureHexagramData?.pinyin}
                      </Animated.Text>
                    </View>
                  ) : (
                    <Text style={styles.hexagramMeta}>
                      {currentHexagramData?.chinese} · {currentHexagramData?.pinyin}
                    </Text>
                  )}
                </View>
              </Animated.View>
            </View>

            {/* Scrollable content: question + interpretation text */}
            <ScrollView
              ref={scrollViewRef}
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* Question display */}
              {question && (
                <View style={styles.questionSection}>
                  <Text style={styles.questionLabel}>{t('oracleExperience.yourQuestion')}</Text>
                  <Text style={styles.questionText}>"{question}"</Text>
                </View>
              )}

              {/* Contemplating state */}
              {state === 'contemplating' && (
                <View style={styles.contemplatingSection}>
                  <Text style={styles.contemplatingText}>{t('oracleExperience.contemplating')}</Text>
                </View>
              )}

              {/* Error state */}
              {state === 'error' && (
                <View style={styles.errorSection}>
                  <Ionicons
                    name={error?.toLowerCase().includes('sign in') || error?.includes('session') ? 'person-circle-outline' : 'cloud-offline-outline'}
                    size={40}
                    color={theme.colors.textTertiary}
                    style={{ marginBottom: 4 }}
                  />
                  <Text style={styles.errorText}>{error}</Text>
                  {!isAuthenticated ? (
                    <>
                      <TouchableOpacity
                        style={styles.signInButton}
                        onPress={() => {
                          haptics.selection();
                          handleDismiss();
                          navigation.navigate('SignIn');
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={t('common.signIn')}
                      >
                        <Ionicons name="log-in-outline" size={18} color={theme.colors.background} style={{ marginRight: 6 }} />
                        <Text style={styles.signInButtonText}>{t('common.signIn')}</Text>
                      </TouchableOpacity>
                      <Text style={styles.privacyNote}>{t('oracleExperience.privacyNote')}</Text>
                    </>
                  ) : (
                    <TouchableOpacity
                      style={styles.retryButton}
                      onPress={handleRetry}
                      accessibilityRole="button"
                      accessibilityLabel={t('common.retry')}
                    >
                      <Text style={styles.retryButtonText}>{t('common.retry')}</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}

              {/* Interpretation sections */}
              {(state === 'revealing' || state === 'complete') && sections.map((section, index) => {
                const sectionLabel = section.type !== 'unknown'
                  ? t(`oracleExperience.${section.type}`)
                  : '';

                if (section.type === 'essence') {
                  return (
                    <View key={index} style={styles.essenceContainer}>
                      {sectionLabel ? (
                        <Text style={styles.essenceHeader}>{sectionLabel.toUpperCase()}</Text>
                      ) : null}
                      <Text style={styles.essenceContent}>{section.content}</Text>
                    </View>
                  );
                }

                return (
                  <View key={index} style={styles.interpretationSection}>
                    {sectionLabel ? (
                      <Text style={styles.sectionHeader}>{sectionLabel.toUpperCase()}</Text>
                    ) : null}
                    <Text style={styles.sectionContent}>{section.content}</Text>
                    {section.type === 'vision' && (
                      <View style={styles.sectionDivider} />
                    )}
                  </View>
                );
              })}

              {/* Bottom spacing */}
              <View style={styles.bottomSpacer} />
            </ScrollView>
          </SafeAreaView>
        </OracleBackground>
      </Animated.View>
    </Modal>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  fixedHeader: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    zIndex: 1,
    paddingHorizontal: theme.spacing.compact,
  },
  backButtonRow: {
    alignItems: 'flex-start',
    marginBottom: -theme.spacing.compact,
  },
  stickyHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    backgroundColor: withOpacity(theme.colors.background, theme.opacity.intense),
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    paddingTop: 60,
    paddingHorizontal: theme.spacing.default,
    paddingBottom: theme.spacing.compact,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.default,
  },
  stickyHexagramContainer: {
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stickyHeaderContent: {
    flex: 1,
  },
  stickyRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stickyNumber: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.goldPrimary,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  stickyDot: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,
  },
  stickyName: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.goldPrimary,
    flex: 1,
  },
  stickyArrow: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,
    marginLeft: theme.spacing.tight,
  },
  stickyChinese: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  stickyCloseButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  animatedTextContainer: {
    position: 'relative',
    minHeight: 24,
    overflow: 'visible',
    width: '100%',
    alignItems: 'center',
  },
  animatedRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swipeIndicator: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 8,
  },
  swipeBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.relaxed,
    paddingTop: theme.spacing.default,
  },
  hexagramSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 0,
    paddingBottom: theme.spacing.tight,
    paddingHorizontal: theme.spacing.default,
    backgroundColor: 'transparent',
  },
  hexagramSectionSticky: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: withOpacity(theme.colors.background, 0.95),
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    paddingVertical: theme.spacing.default,
  },
  hexagramInfo: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.tight,
    width: '100%',
  },
  hexagramNumber: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.goldPrimary,
    fontWeight: theme.typography.fontWeight.semibold,
    textAlign: 'center',
  },
  hexagramMeta: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  transitionArrow: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,
    fontWeight: theme.typography.fontWeight.regular,
  },
  hexagramGlow: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    // Center the glow behind hexagram using transform
    alignSelf: 'center',
    top: theme.spacing.spacious + 20, // Account for padding + offset to visual center
  },
  hexagramName: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.goldPrimary,
    textAlign: 'center',
    alignSelf: 'stretch',
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  transformText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textTertiary,
    marginTop: theme.spacing.tight,
  },
  questionSection: {
    alignItems: 'center',
    paddingVertical: theme.spacing.default,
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

    textAlign: 'center',
  },
  contemplatingSection: {
    alignItems: 'center',
    paddingVertical: theme.spacing.vast,
    gap: theme.spacing.default,
  },
  contemplatingText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.textTertiary,

  },
  errorSection: {
    alignItems: 'center',
    paddingVertical: theme.spacing.spacious,
    gap: theme.spacing.default,
  },
  errorText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.goldMuted,
    paddingVertical: theme.spacing.compact,
    paddingHorizontal: theme.spacing.relaxed,
    borderRadius: theme.radius.medium,
  },
  retryButtonText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.goldPrimary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  signInButton: {
    backgroundColor: theme.colors.goldPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.compact,
    paddingHorizontal: theme.spacing.relaxed,
    borderRadius: theme.radius.medium,
  },
  signInButtonText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.background,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  privacyNote: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textTertiary,
    textAlign: 'center',
    marginTop: theme.spacing.compact,
    opacity: 0.7,
  },
  interpretationSection: {
    paddingVertical: theme.spacing.default,
  },
  sectionHeader: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wider,
    marginBottom: theme.spacing.compact,
    textAlign: 'center',
  },
  sectionContent: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textPrimary,
    lineHeight: theme.typography.fontSize.bodyM * theme.typography.lineHeight.relaxed,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: theme.colors.goldMuted,
    marginTop: theme.spacing.relaxed,
    opacity: 0.4,
  },
  essenceContainer: {
    marginTop: theme.spacing.spacious,
    borderWidth: 1,
    borderColor: theme.colors.goldDark,
    borderRadius: theme.radius.medium,
    paddingVertical: theme.spacing.relaxed,
    paddingHorizontal: theme.spacing.default,
    alignItems: 'center',
  },
  essenceHeader: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.goldMuted,
    letterSpacing: theme.typography.letterSpacing.widest,
    marginBottom: theme.spacing.compact,
  },
  essenceContent: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.goldPrimary,

    textAlign: 'center',
    lineHeight: theme.typography.fontSize.bodyL * theme.typography.lineHeight.loose,
  },
  bottomSpacer: {
    height: theme.spacing.vast,
  },
});
