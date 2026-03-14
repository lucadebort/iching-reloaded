/**
 * "Voices of the Sages" — Gate V, Activity 2
 * A curated collection of wisdom from the great interpreters of the I Ching.
 * Each sage is presented with an ethereal portrait and a series of contemplative readings.
 */

import React, { useMemo, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  type ImageSourcePropType,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../../types/navigation';
import { useTheme } from '../../../contexts/ThemeContext';
import { ScreenContainer } from '../../../components/ui/ScreenContainer';
import { useTranslation } from 'react-i18next';
import { haptics } from '../../../design/haptics';
import { SAGES, SAGE_DEFS, SAGE_PORTRAITS, type SageDef } from './sagesData';

// ────────────────────────────────
// Ethereal Portrait Component
// ────────────────────────────────

export function EtherealPortrait({
  sageId,
  accentColor,
  size = 88,
}: {
  sageId: string;
  accentColor: string;
  size?: number;
}) {
  const portrait = SAGE_PORTRAITS[sageId];

  return (
    <View style={{ width: size, height: size }}>
      {portrait && (
        <Image
          source={portrait}
          style={{
            width: size,
            height: size,
            tintColor: accentColor,
            opacity: 0.55,
          }}
          resizeMode="contain"
        />
      )}
    </View>
  );
}

// ────────────────────────────────
// Sage Card Component
// ────────────────────────────────

function SageCard({
  sage,
  index,
  theme,
  onPress,
}: {
  sage: SageDef;
  index: number;
  theme: ReturnType<typeof import('../../../design/theme').createTheme>;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  const accentColor =
    (theme.colors as Record<string, string>)[sage.accent] || theme.colors.goldPrimary;
  const styles = useMemo(() => cardStyles(theme, accentColor), [theme, accentColor]);

  return (
    <Animated.View entering={FadeInDown.duration(400).delay(index * 80)}>
      <TouchableOpacity
        style={styles.card}
        onPress={() => {
          haptics.selection();
          onPress();
        }}
        activeOpacity={0.8}
      >
        <View style={styles.cardRow}>
          {/* Ethereal portrait — overflows card for organic shape */}
          <View style={styles.portraitWrap}>
            <EtherealPortrait
              sageId={sage.id}
              accentColor={accentColor}
              size={64}
            />
          </View>

          {/* Info */}
          <View style={styles.cardInfo}>
            <Text style={styles.cardName}>{t(`sages.${sage.id}Name` as any)}</Text>
            <Text style={styles.cardDates}>{t(`sages.${sage.id}Dates` as any)}</Text>
            <Text style={styles.cardTagline} numberOfLines={2}>
              {t(`sages.${sage.id}Tagline` as any)}
            </Text>
          </View>

          {/* Arrow */}
          <View style={styles.cardRight}>
            <Text style={styles.cardArrow}>{'\u2192'}</Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const cardStyles = (
  theme: ReturnType<typeof import('../../../contexts/ThemeContext').useTheme>['theme'],
  accentColor: string,
) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.medium,
      marginBottom: theme.spacing.default,
    },
    cardRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingRight: theme.spacing.default,
      paddingVertical: theme.spacing.compact,
    },
    portraitWrap: {
      marginTop: -4,
      marginBottom: -4,
      marginLeft: 4,
    },
    cardInfo: {
      flex: 1,
      paddingVertical: theme.spacing.compact,
    },
    cardName: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
      marginBottom: 2,
    },
    cardDates: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: accentColor,
      fontWeight: theme.typography.fontWeight.medium,
      marginBottom: theme.spacing.tight,
    },
    cardTagline: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textTertiary,
      lineHeight: 20,
    },
    cardRight: {
      alignItems: 'flex-end',
      justifyContent: 'center',
      paddingLeft: theme.spacing.compact,
    },
    cardProgress: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
      marginBottom: 4,
    },
    cardArrow: {
      fontSize: 18,
      color: theme.colors.textTertiary,
      opacity: 0.5,
    },
  });

// ────────────────────────────────
// Main Screen
// ────────────────────────────────

export default function SagesScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<RootStackNavigationProp>();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const handleBack = useCallback(() => {
    haptics.selection();
    navigation.goBack();
  }, [navigation]);

  const handleSagePress = useCallback(
    (sageId: string) => {
      navigation.navigate('SageReading', { sageId });
    },
    [navigation],
  );

  return (
    <ScreenContainer style={styles.container} edges={['top']}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Text style={styles.backArrow}>{'\u2190'}</Text>
        </TouchableOpacity>
        <View style={styles.topBarCenter}>
          <Text style={styles.topTitle}>{t('sages.title')}</Text>
        </View>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.Text entering={FadeIn.duration(500)} style={styles.bodyLabel}>{t('sages.subtitle')}</Animated.Text>

        <Animated.Text entering={FadeIn.duration(500).delay(100)} style={styles.intro}>
          {t('sages.intro')}
        </Animated.Text>

        {/* Sage cards */}
        <View style={styles.cardList}>
          {SAGE_DEFS.map((sage, index) => (
            <SageCard
              key={sage.id}
              sage={sage}
              index={index}

              theme={theme}
              onPress={() => handleSagePress(sage.id)}
            />
          ))}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

// ────────────────────────────────
// Styles
// ────────────────────────────────

const createStyles = (
  theme: ReturnType<typeof import('../../../contexts/ThemeContext').useTheme>['theme'],
) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.default,
      paddingVertical: theme.spacing.compact,
    },
    backButton: {
      width: 40,
      padding: theme.spacing.tight,
    },
    backArrow: {
      fontSize: 24,
      color: theme.colors.goldPrimary,
    },
    topBarCenter: { flex: 1, alignItems: 'center' },
    topTitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: theme.spacing.vast,
    },
    bodyLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.goldDark,
      letterSpacing: theme.typography.letterSpacing.ultra,
      textTransform: 'uppercase',
      textAlign: 'center',
      paddingHorizontal: theme.spacing.default,
      paddingTop: theme.spacing.relaxed,
      marginBottom: theme.spacing.compact,
    },
    intro: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,

      color: theme.colors.textSecondary,
      lineHeight: 26,
      textAlign: 'center',
      paddingHorizontal: theme.spacing.relaxed,
      marginBottom: theme.spacing.compact,
    },
    // Card list
    cardList: {
      paddingHorizontal: theme.spacing.default,
    },
  });
