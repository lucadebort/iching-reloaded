/**
 * OnboardingScreen2 — Il Rito
 * Ancient Chinese coins (圓形方孔). Three throws build a hexagram.
 * Hexagram #48 The Well (井) — the inexhaustible source of wisdom.
 */

import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useRef, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { OracleBackground } from '../../components/oracle/OracleBackground';
import { haptics } from '../../design/haptics';

// Hexagram #48 The Well (井): lines bottom→top: yin, yang, yang, yin, yang, yin
const WELL_LINES: boolean[] = [false, true, true, false, true, false]; // false=yin, true=yang

interface OnboardingScreen2Props {
  onContinue: () => void;
}

export default function OnboardingScreen2({ onContinue }: OnboardingScreen2Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [throwCount, setThrowCount] = useState(0);
  const [revealedLines, setRevealedLines] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [instruction, setInstruction] = useState<string>(t('onboarding.screen2InstructionInitial'));

  // Entrance animations
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const decoratorOpacity = useRef(new Animated.Value(0)).current;
  const instructionOpacity = useRef(new Animated.Value(0)).current;

  // Coin animations (3 coins) — single useRef per array to avoid hooks-in-loop
  const coinScales = useRef([new Animated.Value(0), new Animated.Value(0), new Animated.Value(0)]).current;
  const coinFlipScaleX = useRef([new Animated.Value(1), new Animated.Value(1), new Animated.Value(1)]).current;
  const coinBgProgress = useRef([new Animated.Value(0), new Animated.Value(0), new Animated.Value(0)]).current;
  const coinContainerOpacity = useRef(new Animated.Value(1)).current;
  const coinContainerScale = useRef(new Animated.Value(1)).current;
  const coinPulse = useRef(new Animated.Value(1)).current;

  // Line animations (6 lines) — single useRef wrapping the array
  const lineWidths = useRef(Array.from({ length: 6 }, () => new Animated.Value(0))).current;
  const lineOpacities = useRef(Array.from({ length: 6 }, () => new Animated.Value(0))).current;

  // Result animations
  const resultOpacity = useRef(new Animated.Value(0)).current;
  const resultScale = useRef(new Animated.Value(0.95)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const buttonOpacity = useRef(new Animated.Value(0)).current;

  // Instruction cross-fade
  const instructionFade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Entrance sequence
    Animated.sequence([
      // Title
      Animated.timing(titleOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      // Decorator
      Animated.timing(decoratorOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(200),
      // Coins appear with stagger
      Animated.stagger(150, coinScales.map(scale =>
        Animated.timing(scale, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.back(1.3)),
          useNativeDriver: false,
        })
      )),
      // Instruction
      Animated.timing(instructionOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Gentle pulse to hint coins are tappable
      Animated.loop(
        Animated.sequence([
          Animated.timing(coinPulse, {
            toValue: 1.08,
            duration: 1200,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(coinPulse, {
            toValue: 1,
            duration: 1200,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      ).start();
    });
  }, []);

  const crossFadeInstruction = useCallback((newText: string) => {
    Animated.timing(instructionFade, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start(() => {
      setInstruction(newText);
      Animated.timing(instructionFade, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    });
  }, [instructionFade]);

  const animateLine = useCallback((lineIndex: number) => {
    return Animated.parallel([
      Animated.timing(lineOpacities[lineIndex], {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(lineWidths[lineIndex], {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false, // width requires layout
      }),
    ]);
  }, [lineOpacities, lineWidths]);

  const flipCoins = useCallback((onComplete: () => void) => {
    // Staggered flip: scaleX 1→0→1 for each coin
    const flipSequences = coinFlipScaleX.map((scaleX, i) =>
      Animated.sequence([
        Animated.delay(i * 60),
        // Crush
        Animated.timing(scaleX, {
          toValue: 0,
          duration: 120,
          easing: Easing.in(Easing.ease),
          useNativeDriver: false,
        }),
        // Expand with gold bg
        Animated.parallel([
          Animated.spring(scaleX, {
            toValue: 1,
            tension: 120,
            friction: 6,
            useNativeDriver: false,
          }),
          Animated.timing(coinBgProgress[i], {
            toValue: 1,
            duration: 80,
            useNativeDriver: false,
          }),
        ]),
      ])
    );

    Animated.parallel(flipSequences).start(() => {
      // After flip, fade coins back to idle state
      setTimeout(() => {
        Animated.parallel(
          coinBgProgress.map(bg =>
            Animated.timing(bg, {
              toValue: 0,
              duration: 300,
              useNativeDriver: false,
            })
          )
        ).start(onComplete);
      }, 300);
    });
  }, [coinFlipScaleX, coinBgProgress]);

  const handleThrow = useCallback(() => {
    if (throwCount >= 3) return;

    const currentThrow = throwCount;
    const lineIndex = currentThrow; // 0, 1, 2

    // Stop pulse on first tap
    if (currentThrow === 0) {
      coinPulse.stopAnimation();
      coinPulse.setValue(1);
    }

    // Flip coins
    flipCoins(() => {
      // Coins are back to idle
    });

    // Haptic for line type
    const isYang = WELL_LINES[lineIndex];
    if (currentThrow === 2) {
      haptics.trigramComplete();
    } else if (isYang) {
      haptics.yangLine();
    } else {
      haptics.yinLine();
    }

    // Draw the line after a brief delay
    setTimeout(() => {
      setRevealedLines(lineIndex + 1);
      animateLine(lineIndex).start();
    }, 200);

    // Update instruction
    if (currentThrow === 0) {
      setTimeout(() => crossFadeInstruction(t('onboarding.screen2InstructionAgain')), 400);
    } else if (currentThrow === 1) {
      setTimeout(() => crossFadeInstruction(t('onboarding.screen2InstructionOnceMore')), 400);
    }

    // After third throw: coins disappear, auto-complete
    if (currentThrow === 2) {
      setTimeout(() => {
        // Fade out coins
        Animated.parallel([
          Animated.timing(coinContainerOpacity, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(coinContainerScale, {
            toValue: 0.8,
            duration: 400,
            useNativeDriver: true,
          }),
        ]).start(() => {
          crossFadeInstruction(t('onboarding.screen2InstructionBridge'));

          // Longer pause with bridge text, then auto-complete
          setTimeout(() => {
            crossFadeInstruction('');
            setTimeout(() => autoCompleteHexagram(), 300);
          }, 1200);
        });
      }, 800);
    }

    setThrowCount(currentThrow + 1);
  }, [throwCount, flipCoins, animateLine, crossFadeInstruction, coinPulse]);

  const autoCompleteHexagram = useCallback(() => {
    // Auto-animate lines 3, 4, 5 (indices 3→5) with haptics
    const autoLines = [3, 4, 5];
    let delay = 0;

    autoLines.forEach((lineIndex, i) => {
      setTimeout(() => {
        setRevealedLines(lineIndex + 1);

        // Haptic for each line
        const isYang = WELL_LINES[lineIndex];
        if (isYang) {
          haptics.yangLine();
        } else {
          haptics.yinLine();
        }

        animateLine(lineIndex).start();

        // After last auto line: reveal result
        if (i === autoLines.length - 1) {
          setTimeout(() => {
            haptics.success();
            setShowResult(true);

            // "The Well" appears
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

            // Subtitle
            setTimeout(() => {
              Animated.timing(subtitleOpacity, {
                toValue: 1,
                duration: 400,
                useNativeDriver: true,
              }).start();
            }, 400);

            // Continue button
            setTimeout(() => {
              Animated.timing(buttonOpacity, {
                toValue: 1,
                duration: 400,
                useNativeDriver: true,
              }).start();
            }, 900);
          }, 400);
        }
      }, delay);
      delay += 400;
    });
  }, [animateLine, resultOpacity, resultScale, subtitleOpacity, buttonOpacity]);

  const handleContinue = () => {
    haptics.selection();
    onContinue();
  };

  const styles = createStyles(theme);
  const LINE_WIDTH = 80;

  return (
    <OracleBackground>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.content}>
          {/* Title */}
          <View style={styles.headerContainer}>
            <Animated.Text style={[styles.title, { opacity: titleOpacity }]}>
              {t('onboarding.screen2Title')}
            </Animated.Text>
            <Animated.View style={[styles.decorator, { opacity: decoratorOpacity }]} />
          </View>

          {/* Center: Coins + Lines */}
          <View style={styles.centerContainer}>
            {/* Coins — kept in DOM at opacity 0 to preserve layout */}
              <Animated.View
                style={[
                  styles.coinsRow,
                  {
                    opacity: coinContainerOpacity,
                    transform: [{ scale: coinContainerScale }, { scale: coinPulse }],
                  },
                ]}
                pointerEvents={throwCount >= 3 ? 'none' : 'auto'}
              >
                <TouchableOpacity
                  style={styles.coinTouchArea}
                  onPress={handleThrow}
                  activeOpacity={1}
                  disabled={throwCount >= 3}
                  accessibilityRole="button"
                  accessibilityLabel={t('onboarding.screen2CastA11y', { throwNumber: throwCount + 1 })}
                >
                  {coinScales.map((scale, i) => (
                    <Animated.View
                      key={i}
                      style={[
                        styles.coin,
                        {
                          transform: [{ scale }, { scaleX: coinFlipScaleX[i] }],
                          backgroundColor: coinBgProgress[i].interpolate({
                            inputRange: [0, 1],
                            outputRange: [theme.colors.surface, theme.colors.goldPrimary],
                          }),
                          borderColor: coinBgProgress[i].interpolate({
                            inputRange: [0, 1],
                            outputRange: [theme.colors.goldMuted, theme.colors.goldLight],
                          }),
                          shadowOpacity: coinBgProgress[i].interpolate({
                            inputRange: [0, 0.5, 1],
                            outputRange: [0, 0.4, 0.2],
                          }),
                        },
                      ]}
                    >
                      {/* Square hole (圓形方孔) */}
                      <Animated.View
                        style={[
                          styles.coinHole,
                          {
                            backgroundColor: coinBgProgress[i].interpolate({
                              inputRange: [0, 1],
                              outputRange: [theme.colors.background, theme.colors.goldDark],
                            }),
                          },
                        ]}
                      />
                    </Animated.View>
                  ))}
                </TouchableOpacity>
              </Animated.View>

            {/* Instruction */}
            {instruction !== '' && (
              <Animated.Text
                style={[
                  styles.instruction,
                  { opacity: Animated.multiply(instructionOpacity, instructionFade) },
                ]}
              >
                {instruction}
              </Animated.Text>
            )}

            {/* Hexagram lines — bottom to top */}
            <View style={[styles.linesContainer, { width: LINE_WIDTH }]}>
              {Array.from({ length: 6 }).map((_, i) => {
                // Render from top (index 5) to bottom (index 0) in the View
                const lineIndex = 5 - i;
                if (lineIndex >= revealedLines && !showResult) return <View key={lineIndex} style={styles.linePlaceholder} />;

                const isYang = WELL_LINES[lineIndex];
                return (
                  <Animated.View
                    key={lineIndex}
                    style={[
                      styles.lineRow,
                      {
                        opacity: lineOpacities[lineIndex],
                      },
                    ]}
                  >
                    {isYang ? (
                      // Yang: solid line
                      <Animated.View
                        style={[
                          styles.yangLine,
                          {
                            width: lineWidths[lineIndex].interpolate({
                              inputRange: [0, 1],
                              outputRange: [0, LINE_WIDTH],
                            }),
                          },
                        ]}
                      />
                    ) : (
                      // Yin: two segments with gap
                      <View style={styles.yinLineContainer}>
                        <Animated.View
                          style={[
                            styles.yinSegment,
                            {
                              width: lineWidths[lineIndex].interpolate({
                                inputRange: [0, 1],
                                outputRange: [0, LINE_WIDTH * 0.375],
                              }),
                            },
                          ]}
                        />
                        <View style={{ width: LINE_WIDTH * 0.25 }} />
                        <Animated.View
                          style={[
                            styles.yinSegment,
                            {
                              width: lineWidths[lineIndex].interpolate({
                                inputRange: [0, 1],
                                outputRange: [0, LINE_WIDTH * 0.375],
                              }),
                            },
                          ]}
                        />
                      </View>
                    )}
                  </Animated.View>
                );
              })}
            </View>

            {/* Result text */}
            {showResult && (
              <>
                <Animated.Text
                  style={[
                    styles.hexagramName,
                    {
                      opacity: resultOpacity,
                      transform: [{ scale: resultScale }],
                    },
                  ]}
                >
                  {t('onboarding.screen2HexagramName')}
                </Animated.Text>
                <Animated.Text style={[styles.subtitle, { opacity: subtitleOpacity }]}>
                  {t('onboarding.screen2Subtitle')}
                </Animated.Text>
              </>
            )}
          </View>

          {/* Continue Button */}
          <Animated.View style={[styles.buttonContainer, { opacity: buttonOpacity }]}>
            <TouchableOpacity
              style={styles.continueButton}
              onPress={handleContinue}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={t('common.continue')}
            >
              <Text style={styles.continueText}>{t('common.continue')}</Text>
            </TouchableOpacity>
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
      alignItems: 'center',
      paddingBottom: theme.spacing.vast,
    },
    headerContainer: {
      alignItems: 'center',
      marginTop: '12%',
    },
    title: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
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
    centerContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      gap: theme.spacing.spacious,
    },
    coinsRow: {
      alignItems: 'center',
    },
    coinTouchArea: {
      flexDirection: 'row',
      gap: 20,
      padding: theme.spacing.default,
    },
    coin: {
      width: 56,
      height: 56,
      borderRadius: 28,
      borderWidth: 1.5,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: theme.colors.goldPrimary,
      shadowOffset: { width: 0, height: 0 },
      shadowRadius: 12,
    },
    coinHole: {
      width: 12,
      height: 12,
      borderRadius: 1,
    },
    instruction: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textSecondary,

      letterSpacing: 0.5,
      textAlign: 'center',
    },
    linesContainer: {
      alignItems: 'center',
      gap: 8,
    },
    linePlaceholder: {
      height: 3,
    },
    lineRow: {
      height: 3,
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    yangLine: {
      height: 3,
      backgroundColor: theme.colors.goldPrimary,
      borderRadius: 1.5,
    },
    yinLineContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
    },
    yinSegment: {
      height: 3,
      backgroundColor: theme.colors.goldPrimary,
      borderRadius: 1.5,
    },
    hexagramName: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
      color: theme.colors.goldPrimary,
      letterSpacing: 1,
    },
    subtitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: theme.typography.fontSize.bodyS * 1.7,
      letterSpacing: 0.3,
    },
    buttonContainer: {
      alignItems: 'center',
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
  });
