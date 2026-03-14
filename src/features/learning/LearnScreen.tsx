/**
 * Learn Screen — The Path of Understanding (道)
 * Five gates leading from yin/yang fundamentals to mastery of the I Ching.
 */

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../types/navigation';
import { useTheme } from '../../contexts/ThemeContext';
import { ScreenHeader } from '../../components/navigation/ScreenHeader';
import { ScreenContainer } from '../../components/ui/ScreenContainer';
import { SwipeableTabView } from '../../components/navigation/SwipeableTabView';
import { GateCard } from '../../components/learning/GateCard';
import { InfoBottomSheet } from '../../components/ui/InfoBottomSheet';
import { IllustrationContainer, InfoSubheading, InfoParagraph } from '../../components/ui/InfoContent';
import Constants from 'expo-constants';
import { getGateProgress, type GateProgress, type GateId } from '../../lib/storage';

const IS_DEV_BUILD = __DEV__ || Constants.expoConfig?.extra?.isDevBuild === true;
import { getGateCompletion, getGateStars } from '../../lib/learning';

interface GateConfig {
  gateId: GateId;
  numeral: string;
  title: string;
  subtitle: string;
  tagline: string;
  route: string;
  accentColorKey: string;
}

const GATES: GateConfig[] = [
  {
    gateId: 1,
    numeral: 'I',
    title: 'learning.gate1Title',
    subtitle: 'learning.gate1Subtitle',
    tagline: 'learning.gate1Tagline',
    route: 'GateYinYang',
    accentColorKey: 'goldPrimary',
  },
  {
    gateId: 2,
    numeral: 'II',
    title: 'learning.gate2Title',
    subtitle: 'learning.gate2Subtitle',
    tagline: 'learning.gate2Tagline',
    route: 'GateTrigrams',
    accentColorKey: 'goldMuted',
  },
  {
    gateId: 3,
    numeral: 'III',
    title: 'learning.gate3Title',
    subtitle: 'learning.gate3Subtitle',
    tagline: 'learning.gate3Tagline',
    route: 'GateHexagrams',
    accentColorKey: 'etherealIndigo',
  },
  {
    gateId: 4,
    numeral: 'IV',
    title: 'learning.gate4Title',
    subtitle: 'learning.gate4Subtitle',
    tagline: 'learning.gate4Tagline',
    route: 'GateChange',
    accentColorKey: 'etherealViolet',
  },
  {
    gateId: 5,
    numeral: 'V',
    title: 'learning.gate5Title',
    subtitle: 'learning.gate5Subtitle',
    tagline: 'learning.gate5Tagline',
    route: 'GateTradition',
    accentColorKey: 'goldDark',
  },
];

export default function LearnScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const navigation = useNavigation<RootStackNavigationProp>();
  const [progress, setProgress] = useState<GateProgress | null>(null);
  const [infoSheetOpen, setInfoSheetOpen] = useState(false);

  useEffect(() => {
    const loadProgress = async () => {
      const data = await getGateProgress();
      setProgress(data);
    };
    loadProgress();
    const unsubscribe = navigation.addListener('focus', loadProgress);
    return unsubscribe;
  }, [navigation]);

  const handleGatePress = useCallback((gate: GateConfig) => {
    navigation.navigate(gate.route as any);
  }, [navigation]);

  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <SwipeableTabView currentTab="Learn">
      <ScreenContainer style={styles.container} edges={['top']}>
        <ScreenHeader
          title={t('learning.title')}
          subtitle={t('learning.headerSubtitle')}
          onInfoPress={() => setInfoSheetOpen(true)}
        />

        <InfoBottomSheet
          isOpen={infoSheetOpen}
          onClose={() => setInfoSheetOpen(false)}
          title={t('infoSheet.learn.title')}
        >
          <IllustrationContainer>
            <Text style={styles.sheetSymbol}>{'\u6613\u7D93'}</Text>
          </IllustrationContainer>
          <InfoSubheading>{t('infoSheet.learn.whyTitle')}</InfoSubheading>
          <InfoParagraph>{t('infoSheet.learn.whyBody')}</InfoParagraph>
          <InfoSubheading>{t('infoSheet.learn.pathTitle')}</InfoSubheading>
          <InfoParagraph>{t('infoSheet.learn.pathBody')}</InfoParagraph>
          <InfoSubheading>{t('infoSheet.learn.howTitle')}</InfoSubheading>
          <InfoParagraph>{t('infoSheet.learn.howBody')}</InfoParagraph>
        </InfoBottomSheet>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.intro}>
            {t('learning.intro')}
          </Text>

          <View style={styles.gatesContainer}>
            {GATES.map((gate, index) => {
              const gateState = progress?.gates[gate.gateId];
              const completion = gateState ? getGateCompletion(gateState) : 0;
              const stars = gateState ? getGateStars(gateState) : { earned: 0, total: 0 };
              const activities = gateState ? Object.values(gateState.activities) : [];
              const completedCount = activities.filter(a => a.completed).length;
              const accentColor = (theme.colors as any)[gate.accentColorKey] ?? theme.colors.goldPrimary;

              return (
                <GateCard
                  key={gate.gateId}
                  index={index}
                  numeral={gate.numeral}
                  title={t(gate.title as any)}
                  subtitle={t(gate.subtitle as any)}
                  tagline={t(gate.tagline as any)}
                  accentColor={accentColor}
                  unlocked={true}
                  completedActivities={completedCount}
                  totalActivities={activities.length}
                  stars={stars}
                  onPress={() => handleGatePress(gate)}
                />
              );
            })}
          </View>
        </ScrollView>
      </ScreenContainer>
    </SwipeableTabView>
  );
}

const createStyles = (theme: ReturnType<typeof import('../../contexts/ThemeContext').useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollView: {
      flex: 1,
    },
    content: {
      paddingHorizontal: theme.spacing.relaxed,
      paddingBottom: theme.spacing.vast,
    },
    intro: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
      lineHeight: theme.typography.fontSize.bodyS * 1.6,
      marginBottom: theme.spacing.relaxed,
    },
    gatesContainer: {
      marginBottom: theme.spacing.relaxed,
    },
    sheetSymbol: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: 56,
      color: theme.colors.goldMuted,
      letterSpacing: 6,
      opacity: 0.8,
    },
  });
