/**
 * OnboardingScreen4 — La Soglia
 * The threshold. Corona matches CastScreen position for visual continuity.
 */

import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { OracleBackground } from '../../components/oracle/OracleBackground';
import { SolarCorona } from '../../components/oracle/SolarCorona';
import { haptics } from '../../design/haptics';

interface OnboardingScreen4Props {
  onComplete: () => void;
}

// CastScreen header: paddingTop(24) + title/subtitle(~40) + paddingBottom(16) = ~80px
const HEADER_HEIGHT = 80;
// CastScreen tab bar base height (excluding safe area bottom)
const TAB_BAR_BASE = 64;

export default function OnboardingScreen4({ onComplete }: OnboardingScreen4Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const coronaOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textTranslateY = useRef(new Animated.Value(20)).current;
  const buttonOpacity = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    const sequence = Animated.sequence([
      Animated.delay(300),

      // Corona fades in
      Animated.timing(coronaOpacity, {
        toValue: 1,
        duration: 800,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),

      // Text rises
      Animated.delay(200),
      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(textTranslateY, {
          toValue: 0,
          duration: 600,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]),

      // Begin button
      Animated.delay(300),
      Animated.parallel([
        Animated.timing(buttonOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(buttonScale, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.back(1.4)),
          useNativeDriver: true,
        }),
      ]),
    ]);

    sequence.start(() => {
      haptics.ritual();
    });
  }, []);

  const handleComplete = () => {
    haptics.success();
    onComplete();
  };

  const styles = createStyles(theme);

  return (
    <OracleBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.content}>
          {/* Header spacer — matches CastScreen header height */}
          <View style={{ height: HEADER_HEIGHT }} />

          {/* Corona — centered like CastScreen voidSpace */}
          <Animated.View style={[styles.coronaContainer, { opacity: coronaOpacity }]}>
            <SolarCorona />
          </Animated.View>

          {/* Bottom section — matches CastScreen bottomSection + tab bar */}
          <View style={[styles.bottomSection, { paddingBottom: theme.spacing.relaxed + TAB_BAR_BASE + Math.max(insets.bottom, 8) }]}>
            <Animated.View
              style={[
                styles.textContainer,
                {
                  opacity: textOpacity,
                  transform: [{ translateY: textTranslateY }],
                },
              ]}
            >
              <Text style={styles.quote}>
                {t('onboarding.screen4Quote')}
              </Text>
            </Animated.View>

            <Animated.View
              style={[
                styles.buttonContainer,
                {
                  opacity: buttonOpacity,
                  transform: [{ scale: buttonScale }],
                },
              ]}
            >
              <TouchableOpacity
                style={styles.beginButton}
                onPress={handleComplete}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={t('onboarding.screen4Btn')}
              >
                <Text style={styles.beginText}>{t('onboarding.screen4Btn')}</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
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
    },
    coronaContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    bottomSection: {
      paddingHorizontal: theme.spacing.relaxed,
      alignItems: 'center',
      gap: theme.spacing.relaxed,
    },
    textContainer: {
      alignItems: 'center',
    },
    quote: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
      color: theme.colors.goldLight,
      textAlign: 'center',
      letterSpacing: 1,
    },
    buttonContainer: {
      alignItems: 'center',
    },
    beginButton: {
      backgroundColor: theme.colors.goldPrimary,
      borderRadius: theme.radius.round,
      paddingVertical: theme.spacing.default,
      paddingHorizontal: theme.spacing.vast * 2,
      minWidth: 200,
      alignItems: 'center',
      shadowColor: theme.colors.goldPrimary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.4,
      shadowRadius: 12,
    },
    beginText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.void,
      fontWeight: theme.typography.fontWeight.semibold,
      letterSpacing: 3,
      textTransform: 'uppercase',
    },
  });
