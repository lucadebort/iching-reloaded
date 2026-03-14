/**
 * GateScreen — Reusable template for individual gate pages.
 * Shows gate header, intro text, decorative divider, and activity cards.
 */

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../types/navigation';
import { useTheme } from '../../contexts/ThemeContext';
import { ScreenContainer } from '../../components/ui/ScreenContainer';
import { ActivityCard } from '../../components/learning/ActivityCard';
import Constants from 'expo-constants';
import { getGateProgress, type GateId, type ActivityProgress } from '../../lib/storage';

const IS_DEV_BUILD = __DEV__ || Constants.expoConfig?.extra?.isDevBuild === true;

export interface GateActivity {
  id: string;
  title: string;
  description: string;
  route: string;
  routeParams?: Record<string, any>;
  onPress?: () => void | Promise<void>;
  alwaysUnlocked?: boolean;
}

interface GateScreenProps {
  gateId: GateId;
  numeral: string;
  title: string;
  subtitle: string;
  intro: string;
  accentColor: string;
  activities: GateActivity[];
  allUnlocked?: boolean;
}

export function GateScreen({
  gateId,
  numeral,
  title,
  subtitle,
  intro,
  accentColor,
  activities,
  allUnlocked = false,
}: GateScreenProps) {
  const { theme } = useTheme();
  const navigation = useNavigation<RootStackNavigationProp>();
  const [activityProgress, setActivityProgress] = useState<Record<string, ActivityProgress>>({});

  useEffect(() => {
    const loadProgress = async () => {
      const progress = await getGateProgress();
      setActivityProgress(progress.gates[gateId]?.activities ?? {});
    };
    loadProgress();
    const unsubscribe = navigation.addListener('focus', loadProgress);
    return unsubscribe;
  }, [gateId, navigation]);

  const handleActivityPress = useCallback((activity: GateActivity) => {
    if (activity.onPress) {
      activity.onPress();
    } else {
      navigation.navigate(activity.route as any, activity.routeParams as any);
    }
  }, [navigation]);

  const styles = useMemo(() => createStyles(theme, accentColor), [theme, accentColor]);

  // All activities are unlocked — progression tracked via stars/completion
  const isActivityUnlocked = (_index: number): boolean => true;

  return (
    <ScreenContainer style={styles.container} edges={['top']}>
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Text style={styles.backArrow} maxFontSizeMultiplier={1}>{'\u2190'}</Text>
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.subtitle} numberOfLines={1} maxFontSizeMultiplier={1.2}>{numeral} · {subtitle}</Text>
          <Text style={styles.title} numberOfLines={1} maxFontSizeMultiplier={1.2}>{title}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >

        <Text style={styles.intro} maxFontSizeMultiplier={1.3}>{intro}</Text>

        <View style={styles.activitiesContainer}>
          {activities.map((activity, index) => {
            const progress = activityProgress[activity.id];
            const unlocked = isActivityUnlocked(index);

            return (
              <ActivityCard
                key={activity.id}
                activityId={activity.id}
                index={index}
                title={activity.title}
                description={activity.description}
                accentColor={accentColor}
                unlocked={unlocked}
                stars={progress?.stars ?? 0}
                onPress={() => handleActivityPress(activity)}
              />
            );
          })}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const createStyles = (
  theme: ReturnType<typeof import('../../contexts/ThemeContext').useTheme>['theme'],
  accentColor: string,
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
      gap: theme.spacing.compact,
    },
    backButton: {
      padding: theme.spacing.tight,
    },
    backArrow: {
      fontSize: 24,
      color: theme.colors.goldPrimary,
    },
    headerInfo: {
      flex: 1,
    },
    title: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldPrimary,
    },
    subtitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.goldMuted,
      textTransform: 'uppercase',
      letterSpacing: theme.typography.letterSpacing.wide,
      marginTop: 1,
    },
    scrollView: {
      flex: 1,
    },
    content: {
      paddingHorizontal: theme.spacing.default,
      paddingTop: theme.spacing.default,
      paddingBottom: theme.spacing.vast,
    },
    intro: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,

      color: theme.colors.textSecondary,
      lineHeight: 26,
      paddingHorizontal: theme.spacing.compact,
      marginBottom: theme.spacing.relaxed,
    },
    divider: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: theme.spacing.relaxed,
      paddingHorizontal: theme.spacing.spacious,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: theme.colors.goldDark,
      opacity: 0.3,
    },
    dividerSymbol: {
      fontSize: 8,
      color: theme.colors.goldMuted,
      marginHorizontal: theme.spacing.default,
    },
    activitiesContainer: {
      marginBottom: theme.spacing.relaxed,
    },
  });
