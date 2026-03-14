/**
 * OnboardingScreen3 - The Method
 * Interactive coin toss demo with mystical atmosphere
 */

import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { OracleBackground } from '../../components/oracle/OracleBackground';
import { haptics } from '../../design/haptics';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface OnboardingScreen3Props {
  onContinue: () => void;
}

export default function OnboardingScreen3({ onContinue }: OnboardingScreen3Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [flips, setFlips] = useState(0);
  const [result, setResult] = useState<string | null>(null);

  // Animation values
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const decoratorOpacity = useRef(new Animated.Value(0)).current;
  const instructionOpacity = useRef(new Animated.Value(0)).current;
  const coinOpacity = useRef(new Animated.Value(0)).current;
  const coinScale = useRef(new Animated.Value(0.8)).current;
  const flipAnim = useRef(new Animated.Value(0)).current;
  const resultOpacity = useRef(new Animated.Value(0)).current;
  const resultScale = useRef(new Animated.Value(0.9)).current;
  const buttonOpacity = useRef(new Animated.Value(0)).current;
  const coinGlow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance animations
    Animated.sequence([
      Animated.timing(titleOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(decoratorOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(200),
      Animated.timing(instructionOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(coinOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.spring(coinScale, {
          toValue: 1,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // Subtle coin glow pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(coinGlow, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(coinGlow, {
          toValue: 0.3,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const handleFlip = () => {
    if (flips >= 3) return;

    haptics.medium();

    // Coin flip animation
    Animated.sequence([
      Animated.parallel([
        Animated.timing(flipAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(coinScale, {
          toValue: 0.9,
          duration: 200,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(flipAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(coinScale, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    const newFlips = flips + 1;
    setFlips(newFlips);

    if (newFlips === 3) {
      // Show result after 3 flips
      setTimeout(() => {
        setResult(t('onboarding.screen3ResultSymbol'));
        haptics.success();

        // Animate result appearance
        Animated.parallel([
          Animated.timing(resultOpacity, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.spring(resultScale, {
            toValue: 1,
            tension: 50,
            friction: 8,
            useNativeDriver: true,
          }),
        ]).start();

        // Show continue button
        setTimeout(() => {
          Animated.timing(buttonOpacity, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }).start();
        }, 500);
      }, 400);
    }
  };

  const handleContinue = () => {
    haptics.selection();
    onContinue();
  };

  const rotateInterpolate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const styles = createStyles(theme);

  return (
    <OracleBackground>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.headerContainer}>
            <Animated.Text style={[styles.title, { opacity: titleOpacity }]}>
              {t('onboarding.screen3Title')}
            </Animated.Text>
            <Animated.View style={[styles.decorator, { opacity: decoratorOpacity }]} />
          </View>

          {/* Interactive Demo */}
          <View style={styles.demoContainer}>
            <Animated.Text style={[styles.instruction, { opacity: instructionOpacity }]}>
              {flips < 3 ? t('onboarding.screen3InstructionBefore') : t('onboarding.screen3InstructionAfter')}
            </Animated.Text>

            <TouchableOpacity
              onPress={handleFlip}
              activeOpacity={0.8}
              disabled={flips >= 3}
              accessibilityRole="button"
              accessibilityLabel={flips >= 3 ? t('onboarding.screen3FlipCompleteA11y') : t('onboarding.screen3FlipA11y', { flips })}
            >
              <Animated.View
                style={[
                  styles.coinWrapper,
                  {
                    opacity: coinOpacity,
                    transform: [
                      { scale: coinScale },
                      { rotateY: rotateInterpolate },
                    ],
                  },
                ]}
              >
                {/* Coin glow */}
                <Animated.View
                  style={[
                    styles.coinGlow,
                    { opacity: flips >= 3 ? 0 : coinGlow },
                  ]}
                />
                <View style={[styles.coin, flips >= 3 && styles.coinDimmed]}>
                  <Text style={styles.coinSymbol}>☯</Text>
                </View>
              </Animated.View>
            </TouchableOpacity>

            {/* Flip counter dots */}
            <View style={styles.flipCounter}>
              {[0, 1, 2].map((i) => (
                <View
                  key={i}
                  style={[
                    styles.flipDot,
                    flips > i && styles.flipDotActive,
                  ]}
                />
              ))}
            </View>

            {/* Result */}
            {result && (
              <Animated.View
                style={[
                  styles.resultContainer,
                  {
                    opacity: resultOpacity,
                    transform: [{ scale: resultScale }],
                  },
                ]}
              >
                <Text style={styles.result}>{result}</Text>
                <Text style={styles.resultLabel}>{t('onboarding.screen3ResultLabel')}</Text>
              </Animated.View>
            )}
          </View>

          {/* Continue Button */}
          <Animated.View style={{ opacity: buttonOpacity, alignSelf: 'center' }}>
            {flips >= 3 ? (
              <TouchableOpacity
                style={styles.continueButton}
                onPress={handleContinue}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={t('common.continue')}
              >
                <Text style={styles.continueText}>{t('common.continue')}</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.buttonPlaceholder} />
            )}
          </Animated.View>
        </View>
      </SafeAreaView>
    </OracleBackground>
  );
}

const createStyles = (theme: ReturnType<typeof import('../../design/theme').createTheme>) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    content: {
      flex: 1,
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.spacious,
      paddingTop: SCREEN_HEIGHT * 0.12,
      paddingBottom: theme.spacing.vast,
    },
    headerContainer: {
      alignItems: 'center',
    },
    title: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineL,
      color: theme.colors.goldPrimary,
      letterSpacing: 2,
    },
    decorator: {
      width: 40,
      height: 1,
      backgroundColor: theme.colors.goldPrimary,
      marginTop: theme.spacing.default,
      opacity: 0.5,
    },
    demoContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      gap: theme.spacing.spacious,
    },
    instruction: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      letterSpacing: 0.5,

    },
    coinWrapper: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    coinGlow: {
      position: 'absolute',
      width: 140,
      height: 140,
      borderRadius: 70,
      backgroundColor: theme.colors.goldPrimary,
      shadowColor: theme.colors.goldPrimary,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.5,
      shadowRadius: 30,
    },
    coin: {
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: theme.colors.goldPrimary,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: theme.colors.goldLight,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
    },
    coinDimmed: {
      opacity: 0.4,
    },
    coinSymbol: {
      fontSize: 56,
      color: theme.colors.void,
    },
    flipCounter: {
      flexDirection: 'row',
      gap: theme.spacing.compact,
      marginTop: theme.spacing.default,
    },
    flipDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.colors.border,
      opacity: 0.3,
    },
    flipDotActive: {
      backgroundColor: theme.colors.goldPrimary,
      opacity: 1,
    },
    resultContainer: {
      alignItems: 'center',
      marginTop: theme.spacing.spacious,
    },
    result: {
      fontFamily: 'monospace',
      fontSize: 36,
      color: theme.colors.goldLight,
      letterSpacing: 8,
    },
    resultLabel: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textTertiary,
      marginTop: theme.spacing.compact,
      letterSpacing: 2,
      textTransform: 'uppercase',
    },
    continueButton: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.colors.goldPrimary,
      borderRadius: theme.radius.round,
      paddingVertical: theme.spacing.default,
      paddingHorizontal: theme.spacing.vast * 1.5,
      minWidth: 180,
      alignItems: 'center',
    },
    continueText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.goldPrimary,
      letterSpacing: 3,
      textTransform: 'uppercase',
      fontWeight: theme.typography.fontWeight.medium,
    },
    buttonPlaceholder: {
      height: 52,
    },
  });
