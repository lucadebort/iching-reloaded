import { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, SectionList, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../types/navigation';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { theme } from '../../design/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { haptics } from '../../design/haptics';
import { getReadings, type Reading } from '../../lib/storage';
import { formatRelativeTime } from '../../lib/time';
import { ReadingListItem } from '../../components/readings/ReadingListItem';
import { logger } from '../../utils/logger';
import { EmptyState } from '../../components/ui/EmptyState';
import * as Localization from 'expo-localization';
import { useTranslation } from 'react-i18next';

type ViewMode = 'list' | 'calendar';
type CalendarMode = 'day' | 'month';

interface CalendarDay {
  date: Date;
  readings: Reading[];
  isCurrentMonth: boolean;
  isToday: boolean;
}

const VIEW_MODE_KEY = '@iching:history_view_mode';

export default function HistoryScreen() {
  const { t, i18n } = useTranslation();
  const { theme: dynamicTheme } = useTheme();
  const { isAuthenticated } = useAuth();
  const navigation = useNavigation<RootStackNavigationProp>();
  const [readings, setReadings] = useState<Reading[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [calendarMode, setCalendarMode] = useState<CalendarMode>('day');

  const loadSavedViewMode = useCallback(async () => {
    try {
      const savedViewMode = await AsyncStorage.getItem(VIEW_MODE_KEY);
      if (savedViewMode === 'list' || savedViewMode === 'calendar') {
        setViewMode(savedViewMode);
      }
    } catch (error) {
      logger.error('Error loading view mode:', error);
    }
  }, []);

  const saveViewMode = async (mode: ViewMode) => {
    try {
      await AsyncStorage.setItem(VIEW_MODE_KEY, mode);
    } catch (error) {
      logger.error('Error saving view mode:', error);
    }
  };

  const loadReadings = useCallback(async () => {
    setLoading(true);
    try {
      // Get all readings (default limit is 100, sufficient for most users)
      const allReadings = await getReadings();
      setReadings(allReadings);
    } catch (error) {
      logger.error('Error loading readings:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Clear cached data when user signs out or deletes account
  useEffect(() => {
    if (!isAuthenticated) {
      setReadings([]);
    }
  }, [isAuthenticated]);

    // Reload data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadSavedViewMode();
      loadReadings();
    }, [loadSavedViewMode, loadReadings])
  );

  const handleReadingPress = useCallback((reading: Reading) => {
    haptics.selection();
    navigation.navigate('ReadingDetail', {
      readingId: reading.id,
      hexagramNumber: reading.hexagramNumber,
      changingLines: reading.changingLines,
      futureHexagram: reading.futureHexagram,
      lines: reading.lines,
      timestamp: reading.timestamp,
      initialNotes: reading.notes,
    });
  }, [navigation]);

  const toggleViewMode = useCallback(() => {
    haptics.selection();
    const newViewMode = viewMode === 'list' ? 'calendar' : 'list';
    setViewMode(newViewMode);
    saveViewMode(newViewMode);
    setSelectedDate(null);
    setCalendarMode('day'); // Reset to day mode when switching views
  }, [viewMode]);

  const toggleCalendarMode = useCallback(() => {
    haptics.selection();
    setCalendarMode(calendarMode === 'day' ? 'month' : 'day');
    setSelectedDate(null);
  }, [calendarMode]);

  const getReadingsForDate = useCallback((date: Date): Reading[] => {
    const dateStr = date.toDateString();
    return readings.filter(reading => {
      const readingDate = new Date(reading.timestamp);
      return readingDate.toDateString() === dateStr;
    });
  }, [readings]);

  // Detect device's first day of week (1=Sunday, 2=Monday in expo-localization)
  const localeStartDay = (() => {
    try {
      const cal = Localization.getCalendars()[0];
      // expo-localization: 1=Sunday, 2=Monday, ... 7=Saturday
      // Convert to JS convention: 0=Sunday, 1=Monday, ... 6=Saturday
      return cal?.firstWeekday ? (cal.firstWeekday - 1) % 7 : 0;
    } catch {
      return 0; // Default: Sunday
    }
  })();

  const generateCalendarDays = useCallback((): CalendarDay[] => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    // First day of the month
    const firstDay = new Date(year, month, 1);
    const firstDayOfWeek = firstDay.getDay(); // 0 = Sunday

    // Last day of the month
    const lastDay = new Date(year, month + 1, 0);
    const lastDate = lastDay.getDate();

    // Days from previous month
    const prevMonthLastDay = new Date(year, month, 0);
    const prevMonthDays = prevMonthLastDay.getDate();

    const days: CalendarDay[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Calculate offset based on locale's first day of week
    const offset = (firstDayOfWeek - localeStartDay + 7) % 7;

    // Add days from previous month
    for (let i = offset - 1; i >= 0; i--) {
      const date = new Date(year, month - 1, prevMonthDays - i);
      days.push({
        date,
        readings: getReadingsForDate(date),
        isCurrentMonth: false,
        isToday: false,
      });
    }

    // Add days from current month
    for (let i = 1; i <= lastDate; i++) {
      const date = new Date(year, month, i);
      const isToday = date.getTime() === today.getTime();
      days.push({
        date,
        readings: getReadingsForDate(date),
        isCurrentMonth: true,
        isToday,
      });
    }

    // Add days from next month to fill 6 rows (42 days)
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      const date = new Date(year, month + 1, i);
      days.push({
        date,
        readings: getReadingsForDate(date),
        isCurrentMonth: false,
        isToday: false,
      });
    }

    return days;
  }, [currentMonth, getReadingsForDate, localeStartDay]);

  const handleDayPress = useCallback((day: CalendarDay) => {
    haptics.selection();
    if (day.readings.length > 0) {
      setSelectedDate(day.date);
    }
  }, []);

  const handleMonthChange = useCallback((direction: 'prev' | 'next') => {
    haptics.selection();
    const newMonth = new Date(currentMonth);

    if (calendarMode === 'day') {
      // Navigate months
      if (direction === 'prev') {
        newMonth.setMonth(newMonth.getMonth() - 1);
      } else {
        // Don't allow navigation to future months
        const today = new Date();
        const isCurrentMonth = currentMonth.getMonth() === today.getMonth() &&
                               currentMonth.getFullYear() === today.getFullYear();
        if (isCurrentMonth) return;
        newMonth.setMonth(newMonth.getMonth() + 1);
      }
    } else {
      // Navigate years
      if (direction === 'prev') {
        newMonth.setFullYear(newMonth.getFullYear() - 1);
      } else {
        // Don't allow navigation to future years
        const today = new Date();
        if (currentMonth.getFullYear() >= today.getFullYear()) return;
        newMonth.setFullYear(newMonth.getFullYear() + 1);
      }
    }

    setCurrentMonth(newMonth);
    setSelectedDate(null);
  }, [currentMonth, calendarMode]);

  const handleMonthSelect = useCallback((monthIndex: number) => {
    haptics.selection();
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(monthIndex);

    // Don't allow future months
    const today = new Date();
    if (newMonth > today) {
      newMonth.setTime(today.getTime());
    }

    setCurrentMonth(newMonth);
    setCalendarMode('day');
  }, [currentMonth]);

  const isAtCurrentPeriod = useCallback((): boolean => {
    const today = new Date();
    if (calendarMode === 'day') {
      return currentMonth.getMonth() === today.getMonth() &&
             currentMonth.getFullYear() === today.getFullYear();
    } else {
      return currentMonth.getFullYear() >= today.getFullYear();
    }
  }, [currentMonth, calendarMode]);

  const getSelectedDateReadings = useCallback((): Reading[] => {
    if (!selectedDate) return [];
    return getReadingsForDate(selectedDate);
  }, [selectedDate, getReadingsForDate]);

  const formatTimeOnly = useCallback((timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  }, []);

  // Smart grouping: Today/Yesterday for recent, then month+year for older
  const groupedSections = useMemo(() => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const sections: { title: string; data: Reading[] }[] = [];
    let currentTitle = '';

    for (const reading of readings) {
      const date = new Date(reading.timestamp);
      let title: string;

      if (date.toDateString() === today.toDateString()) {
        title = t('history.today');
      } else if (date.toDateString() === yesterday.toDateString()) {
        title = t('history.yesterday');
      } else {
        const monthKeys = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'] as const;
        title = `${t(`history.months.${monthKeys[date.getMonth()]}`)} ${date.getFullYear()}`;
      }

      if (title !== currentTitle) {
        currentTitle = title;
        sections.push({ title, data: [reading] });
      } else {
        sections[sections.length - 1].data.push(reading);
      }
    }

    return sections;
  }, [readings]);

  const renderListItem = useCallback(({ item }: { item: Reading }) => (
    <ReadingListItem
      reading={item}
      onPress={handleReadingPress}
      formatDate={formatRelativeTime}
    />
  ), [handleReadingPress]);

  const renderSectionHeader = useCallback(({ section }: { section: { title: string } }) => (
    <Text style={createStyles(dynamicTheme).sectionHeader}>{section.title}</Text>
  ), [dynamicTheme]);

  const keyExtractor = useCallback((item: Reading) => item.id, []);

  const handleEmptyAction = useCallback(() => {
    haptics.selection();
    navigation.reset({ index: 0, routes: [{ name: 'MainTabs', params: { screen: 'Cast' } }] });
  }, [navigation]);

  const renderCalendarView = () => {
    const calendarDays = generateCalendarDays();
    const allDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const weekDays = [...allDays.slice(localeStartDay), ...allDays.slice(0, localeStartDay)];
    const selectedReadings = getSelectedDateReadings();
    const monthKeys = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'] as const;
    const monthNames = monthKeys.map(k => t(`history.months.${k}`));

    return (
      <ScrollView
        style={styles.calendarContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Month/Year Header */}
        <View style={styles.monthHeader}>
          <TouchableOpacity
            onPress={() => handleMonthChange('prev')}
            style={styles.monthButton}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={calendarMode === 'day' ? t('history.prevMonth') : t('history.prevYear')}
          >
            <Text style={styles.monthArrow} maxFontSizeMultiplier={1}>{'\u2190'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={toggleCalendarMode}
            style={styles.monthTitleButton}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={calendarMode === 'day' ? t('history.monthPicker') : t('history.dayView')}
          >
            <Text style={styles.monthTitle} maxFontSizeMultiplier={1.2}>
              {calendarMode === 'day'
                ? `${monthNames[currentMonth.getMonth()]} ${currentMonth.getFullYear()}`
                : currentMonth.getFullYear().toString()}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleMonthChange('next')}
            style={styles.monthButton}
            activeOpacity={0.7}
            disabled={isAtCurrentPeriod()}
            accessibilityRole="button"
            accessibilityLabel={calendarMode === 'day' ? t('history.nextMonth') : t('history.nextYear')}
          >
            <Text style={[styles.monthArrow, isAtCurrentPeriod() && styles.monthArrowDisabled]} maxFontSizeMultiplier={1}>{'\u2192'}</Text>
          </TouchableOpacity>
        </View>

        {calendarMode === 'day' ? (
          <>
            {/* Week Days */}
            <View style={styles.weekDaysRow}>
              {weekDays.map((day, index) => (
                <View key={index} style={styles.weekDayCell}>
                  <Text style={styles.weekDayText} maxFontSizeMultiplier={1.2}>{day}</Text>
                </View>
              ))}
            </View>

            {/* Calendar Grid - 6 rows of 7 days */}
            <View style={styles.calendarGrid}>
          {calendarDays.map((day, index) => {
            const isSelected = selectedDate?.toDateString() === day.date.toDateString();
            const hasReadings = day.readings.length > 0;

            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dayCell,
                  !day.isCurrentMonth && styles.dayCellOtherMonth,
                  day.isToday && styles.dayCellToday,
                  isSelected && styles.dayCellSelected,
                ]}
                onPress={() => handleDayPress(day)}
                activeOpacity={hasReadings ? 0.7 : 1}
                disabled={!hasReadings}
                accessibilityRole="button"
                accessibilityLabel={`${day.date.toLocaleDateString(i18n.language, { month: 'long', day: 'numeric' })}${hasReadings ? `, ${t('history.reading', { count: day.readings.length })}` : ''}`}
                accessibilityState={{ selected: isSelected }}
              >
                <Text
                  style={[
                    styles.dayText,
                    !day.isCurrentMonth && styles.dayTextOtherMonth,
                    day.isToday && styles.dayTextToday,
                    isSelected && styles.dayTextSelected,
                  ]}
                  maxFontSizeMultiplier={1.2}
                >
                  {day.date.getDate()}
                </Text>
                {hasReadings && (
                  <View style={styles.readingBadge}>
                    <Text style={styles.readingBadgeText} maxFontSizeMultiplier={1}>{day.readings.length}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
            </View>
          </>
        ) : (
          /* Month Selector Grid - 3 rows of 4 months */
          <View style={styles.monthGrid}>
            {monthNames.map((monthName, index) => {
              const testDate = new Date(currentMonth.getFullYear(), index, 1);
              const today = new Date();
              const isFuture = testDate > today;
              const isCurrentMonthYear = index === new Date().getMonth() &&
                                        currentMonth.getFullYear() === new Date().getFullYear();

              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.monthCell,
                    isCurrentMonthYear && styles.monthCellCurrent,
                    index === currentMonth.getMonth() && styles.monthCellSelected,
                  ]}
                  onPress={() => handleMonthSelect(index)}
                  activeOpacity={isFuture ? 1 : 0.7}
                  disabled={isFuture}
                  accessibilityRole="button"
                  accessibilityLabel={monthName}
                  accessibilityState={{ selected: index === currentMonth.getMonth() }}
                >
                  <Text
                    style={[
                      styles.monthCellText,
                      isFuture && styles.monthCellTextFuture,
                      isCurrentMonthYear && styles.monthCellTextCurrent,
                      index === currentMonth.getMonth() && styles.monthCellTextSelected,
                    ]}
                    maxFontSizeMultiplier={1.2}
                  >
                    {monthName.slice(0, 3)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Selected Date Readings */}
        {selectedDate && selectedReadings.length > 0 && (
          <View style={styles.selectedDateSection}>
            <Text style={styles.selectedDateHeader} maxFontSizeMultiplier={1.2}>
              {selectedDate.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric'
              })}
            </Text>
            <View style={styles.selectedReadingsList}>
              {selectedReadings.map((reading) => (
                <ReadingListItem
                  key={reading.id}
                  reading={reading}
                  onPress={handleReadingPress}
                  formatDate={formatTimeOnly}
                />
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    );
  };

  const renderEmptyState = () => (
    <EmptyState
      icon={'☯\uFE0E'}
      title={t('history.emptyTitle')}
      subtitle={t('history.emptySubtitle')}
      actionLabel={t('history.emptyAction')}
      onAction={handleEmptyAction}
    />
  );

  const styles = createStyles(dynamicTheme);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.viewToggle}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="chevron-back" size={24} color={dynamicTheme.colors.goldPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.title} maxFontSizeMultiplier={1.2}>{t('history.title')}</Text>
          <Text style={styles.subtitle} maxFontSizeMultiplier={1.2}>
            {t('history.consultation', { count: readings.length })}
          </Text>
        </View>
        <TouchableOpacity
          onPress={toggleViewMode}
          style={styles.viewToggle}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={viewMode === 'list' ? t('history.calendarViewA11y') : t('history.listViewA11y')}
        >
          <Ionicons
            name={viewMode === 'list' ? 'calendar-outline' : 'list-outline'}
            size={24}
            color={dynamicTheme.colors.goldMuted}
          />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={dynamicTheme.colors.goldPrimary} />
        </View>
      ) : readings.length === 0 ? (
        renderEmptyState()
      ) : viewMode === 'list' ? (
        <SectionList
          sections={groupedSections}
          renderItem={renderListItem}
          renderSectionHeader={renderSectionHeader}
          keyExtractor={keyExtractor}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          initialNumToRender={10}
          windowSize={5}
          stickySectionHeadersEnabled={false}
        />
      ) : (
        renderCalendarView()
      )}
    </SafeAreaView>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.default,
    paddingVertical: theme.spacing.default,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineS,
    color: theme.colors.goldPrimary,
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  subtitle: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textSecondary,
    letterSpacing: theme.typography.letterSpacing.wider,
    textTransform: 'uppercase',
    marginTop: theme.spacing.tight / 2,
  },
  viewToggle: {
    width: theme.touchTarget.min,
    height: theme.touchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.vast,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: theme.spacing.default,
    opacity: 0.3,
  },
  emptyText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.tight,
  },
  emptySubtext: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  listContent: {
    padding: theme.spacing.default,
    paddingBottom: theme.spacing.vast,
  },
  sectionHeader: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wide,
    marginTop: theme.spacing.relaxed,
    marginBottom: theme.spacing.compact,
  },
  calendarContainer: {
    flex: 1,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.default,
    paddingVertical: theme.spacing.default,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  monthButton: {
    width: theme.touchTarget.min,
    height: theme.touchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthArrow: {
    fontSize: 20,
    color: theme.colors.goldMuted,
  },
  monthArrowDisabled: {
    color: theme.colors.border,
  },
  monthTitleButton: {
    paddingHorizontal: theme.spacing.default,
    paddingVertical: theme.spacing.tight,
  },
  monthTitle: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.goldPrimary,
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: theme.spacing.default,
    paddingTop: theme.spacing.default,
  },
  monthCell: {
    width: `${100 / 4}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.subtle,
    padding: theme.spacing.tight,
  },
  monthCellCurrent: {
    borderColor: theme.colors.goldPrimary,
  },
  monthCellSelected: {
    backgroundColor: theme.colors.goldPrimary,
  },
  monthCellText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textPrimary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  monthCellTextFuture: {
    color: theme.colors.border,
  },
  monthCellTextCurrent: {
    color: theme.colors.goldPrimary,
  },
  monthCellTextSelected: {
    color: theme.colors.background,
    fontWeight: theme.typography.fontWeight.bold,
  },
  weekDaysRow: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.default,
    paddingTop: theme.spacing.default,
    paddingBottom: theme.spacing.compact,
  },
  weekDayCell: {
    flex: 1,
    alignItems: 'center',
  },
  weekDayText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.fontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wider,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: theme.spacing.default,
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 0.82,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderRadius: theme.radius.subtle,
  },
  dayCellOtherMonth: {
    opacity: 0.3,
  },
  dayCellToday: {
    backgroundColor: theme.colors.surface,
  },
  dayCellSelected: {
    backgroundColor: theme.colors.goldPrimary,
  },
  dayText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,
  },
  dayTextOtherMonth: {
    color: theme.colors.textTertiary,
  },
  dayTextToday: {
    color: theme.colors.goldPrimary,
    fontWeight: theme.typography.fontWeight.bold,
  },
  dayTextSelected: {
    color: theme.colors.background,
    fontWeight: theme.typography.fontWeight.bold,
  },
  readingBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: theme.colors.goldDark,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  readingBadgeText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.goldGlow,
    fontWeight: theme.typography.fontWeight.bold,
  },
  selectedDateSection: {
    padding: theme.spacing.default,
    paddingTop: theme.spacing.tight,
  },
  selectedDateHeader: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.goldMuted,
    letterSpacing: theme.typography.letterSpacing.wide,
    textTransform: 'uppercase',
    marginBottom: theme.spacing.default,
  },
  selectedReadingsList: {
    gap: theme.spacing.compact,
  },
});