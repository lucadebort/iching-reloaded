/**
 * OnboardingScreen1 — Il Vuoto
 * The eclipse breathes. The app introduces itself.
 */

import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { OracleBackground } from '../../components/oracle/OracleBackground';
import { SolarCorona } from '../../components/oracle/SolarCorona';

interface OnboardingScreen1Props {
  onContinue: () => void;
}

export default function OnboardingScreen1({ onContinue }: OnboardingScreen1Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const coronaOpacity = useRef(new Animated.Value(0)).current;
  const coronaScale = useRef(new Animated.Value(0.85)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const subtitleTranslateY = useRef(new Animated.Value(20)).current;
  const buttonOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(400),

      // Corona emerges
      Animated.parallel([
        Animated.timing(coronaOpacity, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(coronaScale, {
          toValue: 1,
          duration: 1500,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]),

      // Title
      Animated.timing(titleOpacity, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),

      // Subtitle rises
      Animated.delay(200),
      Animated.parallel([
        Animated.timing(subtitleOpacity, {
          toValue: 1,
          duration: 800,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(subtitleTranslateY, {
          toValue: 0,
          duration: 800,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]),

      // Button
      Animated.delay(300),
      Animated.timing(buttonOpacity, {
        toValue: 0.8,
        duration: 800,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const styles = createStyles(theme);

  return (
    <OracleBackground>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.content}>
          {/* Corona */}
          <Animated.View
            style={[
              styles.coronaContainer,
              {
                opacity: coronaOpacity,
                transform: [{ scale: coronaScale }],
              },
            ]}
          >
            <SolarCorona size={220} />
          </Animated.View>

          {/* Title + Subtitle */}
          <View style={styles.textContainer}>
            <Animated.Text style={[styles.title, { opacity: titleOpacity }]}>
              {t('onboarding.screen1Title')}
            </Animated.Text>
            <Animated.View
              style={{
                opacity: subtitleOpacity,
                transform: [{ translateY: subtitleTranslateY }],
              }}
            >
              <Text style={styles.subtitle}>
                {t('onboarding.screen1Subtitle')}
              </Text>
            </Animated.View>
          </View>

          {/* Continue */}
          <Animated.View style={[styles.buttonContainer, { opacity: buttonOpacity }]}>
            <TouchableOpacity
              style={styles.continueButton}
              onPress={onContinue}
              activeOpacity={0.5}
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
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingBottom: theme.spacing.vast,
    },
    coronaContainer: {
      marginTop: '12%',
      height: 220,
      alignItems: 'center',
      justifyContent: 'center',
    },
    textContainer: {
      alignItems: 'center',
      gap: theme.spacing.default,
      paddingHorizontal: theme.spacing.spacious * 1.5,
    },
    title: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineM,
      color: theme.colors.goldPrimary,
      textAlign: 'center',
      letterSpacing: 2,
    },
    subtitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: theme.typography.fontSize.bodyM * 1.7,
      letterSpacing: 0.5,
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
