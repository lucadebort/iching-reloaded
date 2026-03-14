/**
 * JournalScreen - Practice companion and reading journal
 *
 * Central hub for reading history, stats, and insights.
 * Stats and Hexagram Insights migrated from Profile→Journey.
 */

import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import i18n from '../../i18n/config';
import type { RootStackNavigationProp } from '../../types/navigation';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { haptics } from '../../design/haptics';
import { ScreenContainer } from '../../components/ui/ScreenContainer';
import { SwipeableTabView } from '../../components/navigation/SwipeableTabView';
import { ScreenHeader } from '../../components/navigation/ScreenHeader';
import { InfoBottomSheet } from '../../components/ui/InfoBottomSheet';
import { IllustrationContainer, InfoSubheading, InfoParagraph } from '../../components/ui/InfoContent';
import { JournalIllustration } from '../../components/ui/illustrations/JournalIllustration';
import { ReadingListItem } from '../../components/readings/ReadingListItem';
import { EmptyState } from '../../components/ui/EmptyState';
import { StatsRow } from '../../components/ui/StatsRow';
import { SectionHeader } from '../../components/ui/SectionHeader';
import { ActionCard } from '../../components/ui/ActionCard';
import { HexagramGridPreview } from '../../components/profile/HexagramGridPreview';
import { getReadings, type Reading } from '../../lib/storage';
import { getUserStats, type UserStats } from '../../lib/user-stats';

export default function JournalScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<RootStackNavigationProp>();
  const { theme: dynamicTheme } = useTheme();
  const { isAuthenticated } = useAuth();
  const [readings, setReadings] = useState<Reading[]>([]);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [infoSheetOpen, setInfoSheetOpen] = useState(false);

  const styles = useMemo(() => createStyles(dynamicTheme), [dynamicTheme]);

  const loadData = useCallback(async () => {
    try {
      const [allReadings, userStats] = await Promise.all([
        getReadings(100),
        getUserStats(),
      ]);
      setReadings(allReadings);
      setStats(userStats);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const isInitialLoad = useRef(true);

  // Pre-load on mount (before screen is focused) so data is ready
  // when the user first navigates to this tab — no flash.
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Refresh on subsequent focus (tab re-entry)
  useFocusEffect(
    useCallback(() => {
      if (isInitialLoad.current) {
        isInitialLoad.current = false;
        return;
      }
      loadData();
    }, [loadData])
  );

  const handleReadingPress = useCallback((reading: Reading) => {
    haptics.selection();
    navigation.navigate('ReadingDetail', {
      readingId: reading.id,
      hexagramNumber: reading.hexagramNumber,
      changingLines: reading.changingLines,
      futureHexagram: reading.futureHexagram,
      lines: reading.lines,
      initialNotes: reading.notes,
    });
  }, [navigation]);

  const handleAddReading = useCallback(() => {
    haptics.medium();
    navigation.navigate('AddReading');
  }, [navigation]);

  const handleCastReading = useCallback(() => {
    haptics.selection();
    navigation.navigate('Cast' as any);
  }, [navigation]);

  const formatReadingDate = useCallback((timestamp: number): string => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return t('journal.today');
    } else if (date.toDateString() === yesterday.toDateString()) {
      return t('journal.yesterday');
    } else {
      const locale = i18n.language === 'it' ? 'it-IT' : 'en-US';
      return date.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
    }
  }, [t]);

  const hasReadings = readings.length > 0;

  return (
    <ScreenContainer>
      <SwipeableTabView currentTab="Journal">
        <ScreenHeader
          title={t('journal.title')}
          subtitle={hasReadings ? t('journal.reading', { count: readings.length }) : t('journal.subtitle')}
          onInfoPress={() => setInfoSheetOpen(true)}
        />

        <InfoBottomSheet
          isOpen={infoSheetOpen}
          onClose={() => setInfoSheetOpen(false)}
          title={t('infoSheet.journal.title')}
        >
          <IllustrationContainer>
            <JournalIllustration size={120} />
          </IllustrationContainer>
          <InfoSubheading>{t('infoSheet.journal.recordTitle')}</InfoSubheading>
          <InfoParagraph>{t('infoSheet.journal.recordBody')}</InfoParagraph>
          <InfoSubheading>{t('infoSheet.journal.evolutionTitle')}</InfoSubheading>
          <InfoParagraph>{t('infoSheet.journal.evolutionBody')}</InfoParagraph>
          <InfoSubheading>{t('infoSheet.journal.practiceTitle')}</InfoSubheading>
          <InfoParagraph>{t('infoSheet.journal.practiceBody')}</InfoParagraph>
        </InfoBottomSheet>

        {isLoading ? null : !hasReadings ? (
            <EmptyState
              icon={'☯\uFE0E'}
              title={t('journal.emptyTitle')}
              subtitle={t('journal.emptySubtitle')}
              actionLabel={t('journal.castAction')}
              onAction={handleCastReading}
              secondaryActionLabel={t('journal.emptyAction')}
              onSecondaryAction={handleAddReading}
            />
        ) : (
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Journey quote */}
            {stats && (stats.totalReadings > 0) && (
              <Text style={styles.journeyQuote}>
                {t('journal.journeyQuote')}
              </Text>
            )}

            {/* Recent readings — last 5 only */}
            <SectionHeader
              title={t('journal.recent')}
              actionLabel={readings.length > 5 ? t('journal.viewAll') : undefined}
              onAction={readings.length > 5 ? () => {
                if (!isAuthenticated) { navigation.navigate('SignIn', { context: 'viewAll' }); }
                else { navigation.navigate('History'); }
              } : undefined}
            />
            <View style={styles.readingsList}>
              {readings.slice(0, 5).map((reading) => (
                <ReadingListItem
                  key={reading.id}
                  reading={reading}
                  onPress={handleReadingPress}
                  formatDate={formatReadingDate}
                />
              ))}
            </View>

            {/* Record a physical reading — ghost CTA */}
            <View style={styles.addReadingSection}>
              <Text style={styles.addReadingCopy}>
                {t('journal.addReadingHint')}
              </Text>
              <TouchableOpacity
                onPress={handleAddReading}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={t('accessibility.recordManualReading')}
              >
                <Text style={styles.addReadingLink}>{t('journal.addReadingAction')}</Text>
              </TouchableOpacity>
            </View>

            {/* Hexagram Insights */}
            {isAuthenticated && stats && (stats.totalReadings > 0) && (
              <ActionCard
                icon={<Ionicons name="grid-outline" size={22} color={dynamicTheme.colors.goldMuted} />}
                title={t('journal.insightsTitle')}
                subtitle={t('journal.insightsSubtitle')}
                onPress={() => { haptics.selection(); navigation.navigate('Insights'); }}
                accessibilityLabel={t('accessibility.hexagramInsights')}
              />
            )}

            {/* Not authenticated — show sign-in prompt */}
            {!isAuthenticated && hasReadings && (
              <HexagramGridPreview onSignIn={() => navigation.navigate('SignIn')} />
            )}

            {/* Stats — at the bottom */}
            {isAuthenticated && stats && (stats.totalReadings > 0) && (
              <StatsRow items={[
                { value: stats.totalReadings, label: t('journal.statConsultations') },
                { value: `${stats.hexagramsEncountered}/64`, label: t('journal.statHexagrams') },
                { value: stats.daysPracticing, label: t('journal.statDays') },
              ]} />
            )}
          </ScrollView>
        )}
      </SwipeableTabView>
    </ScreenContainer>
  );
}

const createStyles = (theme: ReturnType<typeof import('../../design/theme').createTheme>) =>
  StyleSheet.create({
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: theme.spacing.relaxed,
    },

    journeyQuote: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary,
      lineHeight: theme.typography.fontSize.bodyS * 1.6,
      marginBottom: theme.spacing.relaxed,
    },

    readingsList: {
      gap: theme.spacing.compact,
    },
    addReadingSection: {
      alignItems: 'center',
      paddingVertical: theme.spacing.default,
    },
    addReadingCopy: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      textAlign: 'center',
      marginBottom: theme.spacing.tight,
    },
    addReadingLink: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.goldMuted,
      paddingVertical: theme.spacing.compact,
    },
  });
