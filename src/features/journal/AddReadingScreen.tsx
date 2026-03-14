/**
 * AddReadingScreen - Manual hexagram entry for physical casting methods
 *
 * Full-screen: hexagram centered and large, buttons pinned to bottom.
 * Visual style follows TrigramDrawingCanvas and HexagramVisual:
 *   - Position indicators (1-6) on the left
 *   - Changing dots on the right (like HexagramVisual)
 *   - Gold lines for changing, goldMuted for normal
 *   - Rounded strokeLinecap on lines
 */

import { useState, useRef, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Animated,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../types/navigation';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { haptics } from '../../design/haptics';
import { HexagramVisual } from '../../components/hexagram/HexagramVisual';
import {
  calculateHexagramNumber,
  calculateFutureHexagram,
  getChangingLines,
} from '../../lib/hexagram-calculator';
import { getHexagramFullData, getHexagramSummary } from '../../lib/hexagram-loader';
import { saveReading } from '../../lib/storage';
import { updateWidgetData } from '../../lib/widget-data';
import { ProfileService } from '../../services/ProfileService';
import { logger } from '../../utils/logger';
import * as Localization from 'expo-localization';
import { useTranslation } from 'react-i18next';

// Line value constants
const LINE_YANG = 7;
const LINE_YIN = 8;
const LINE_OLD_YANG = 9;
const LINE_OLD_YIN = 6;
type LineValue = 6 | 7 | 8 | 9;

type BuildPhase = 'building' | 'recognized' | 'details' | 'saving';
type CalendarZoom = 'day' | 'month' | 'year' | 'decade';

// Hexagram line dimensions — proportional to screen, matching trigram canvas aesthetic
const SCREEN_WIDTH = Dimensions.get('window').width;
const HEX_LINE_WIDTH = Math.round(SCREEN_WIDTH * 0.62);
const HEX_LINE_HEIGHT = Math.round(HEX_LINE_WIDTH * 0.035);
const HEX_LINE_GAP = Math.round(HEX_LINE_WIDTH * 0.12);
const HEX_GAP_IN_LINE = Math.round(HEX_LINE_WIDTH * 0.2);
const HEX_DOT_SIZE = Math.max(Math.round(HEX_LINE_HEIGHT * 1.4), 8);
const HEX_DOT_SPACING = Math.round(HEX_LINE_WIDTH * 0.05);

// Calendar helper
function generateCalendarDays(year: number, month: number, firstDayOfWeek: number) {
  const firstDay = new Date(year, month, 1);
  const firstDayOfWeekDay = firstDay.getDay();
  const lastDay = new Date(year, month + 1, 0);
  const lastDate = lastDay.getDate();
  const prevMonthLastDay = new Date(year, month, 0);
  const prevMonthDays = prevMonthLastDay.getDate();

  const days: { date: Date; isCurrentMonth: boolean; isToday: boolean }[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const offset = (firstDayOfWeekDay - firstDayOfWeek + 7) % 7;

  for (let i = offset - 1; i >= 0; i--) {
    const date = new Date(year, month - 1, prevMonthDays - i);
    days.push({ date, isCurrentMonth: false, isToday: false });
  }

  for (let i = 1; i <= lastDate; i++) {
    const date = new Date(year, month, i);
    days.push({ date, isCurrentMonth: true, isToday: date.getTime() === today.getTime() });
  }

  const remainingDays = 42 - days.length;
  for (let i = 1; i <= remainingDays; i++) {
    const date = new Date(year, month + 1, i);
    days.push({ date, isCurrentMonth: false, isToday: false });
  }

  return days;
}

export default function AddReadingScreen() {
  const navigation = useNavigation<RootStackNavigationProp>();
  const { theme: dynamicTheme } = useTheme();
  const { t } = useTranslation();

  const [lines, setLines] = useState<LineValue[]>([]);
  const [phase, setPhase] = useState<BuildPhase>('building');
  const [hexagramNumber, setHexagramNumber] = useState<number | null>(null);
  const [hexagramData, setHexagramData] = useState<{
    name: string; chinese: string; judgment: string; symbol: string; pinyin: string;
  } | null>(null);
  const [futureHexagram, setFutureHexagram] = useState<number | null>(null);
  const [changingLines, setChangingLines] = useState<number[]>([]);
  const [question, setQuestion] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedHour, setSelectedHour] = useState(() => new Date().getHours().toString().padStart(2, '0'));
  const [selectedMinute, setSelectedMinute] = useState(() => new Date().getMinutes().toString().padStart(2, '0'));
  const [showCalendar, setShowCalendar] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const [calendarZoom, setCalendarZoom] = useState<CalendarZoom>('day');

  const buildOpacity = useRef(new Animated.Value(1)).current;
  const resultOpacity = useRef(new Animated.Value(0)).current;

  const styles = useMemo(() => createStyles(dynamicTheme), [dynamicTheme]);
  const currentLineIndex = lines.length;

  const localeStartDay = useMemo(() => {
    try {
      const cal = Localization.getCalendars()[0];
      return cal?.firstWeekday ? (cal.firstWeekday - 1) % 7 : 0;
    } catch { return 0; }
  }, []);

  // --- Handlers ---

  const handleAddLine = useCallback((value: typeof LINE_YANG | typeof LINE_YIN) => {
    if (value === LINE_YANG) haptics.yangLine();
    else haptics.yinLine();

    const newLines = [...lines, value as LineValue];
    setLines(newLines);

    if (newLines.length === 6) {
      haptics.trigramComplete();
    }
  }, [lines]);

  const handleConfirmHexagram = useCallback(async () => {
    haptics.selection();

    const hexNum = calculateHexagramNumber(lines);
    const changing = getChangingLines(lines);
    const future = calculateFutureHexagram(lines);

    setHexagramNumber(hexNum);
    setChangingLines(changing);
    setFutureHexagram(future);

    const fullData = await getHexagramFullData(hexNum);
    const summary = getHexagramSummary(hexNum);
    if (fullData && summary) {
      setHexagramData({
        name: fullData.name, chinese: fullData.chinese,
        judgment: fullData.judgment, symbol: summary.symbol, pinyin: summary.pinyin,
      });
    }

    Animated.sequence([
      Animated.delay(200),
      Animated.parallel([
        Animated.timing(buildOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.timing(resultOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]),
    ]).start(() => setPhase('recognized'));
  }, [lines, buildOpacity, resultOpacity]);

  const handleToggleChanging = useCallback((lineIndex: number) => {
    haptics.ritual();
    setLines(prev => {
      const updated = [...prev];
      const v = updated[lineIndex];
      if (v === LINE_YANG) updated[lineIndex] = LINE_OLD_YANG;
      else if (v === LINE_OLD_YANG) updated[lineIndex] = LINE_YANG;
      else if (v === LINE_YIN) updated[lineIndex] = LINE_OLD_YIN;
      else if (v === LINE_OLD_YIN) updated[lineIndex] = LINE_YIN;
      return updated;
    });
  }, []);

  const handleUndo = useCallback(() => {
    if (lines.length === 0) return;
    haptics.selection();
    setLines(lines.slice(0, -1));
  }, [lines]);

  const handleReset = useCallback(() => {
    haptics.selection();
    setLines([]); setPhase('building');
    setHexagramNumber(null); setHexagramData(null);
    setFutureHexagram(null); setChangingLines([]);
    setQuestion(''); setNotes('');
    setSelectedDate(new Date()); setShowCalendar(false); setCalendarZoom('day');
    buildOpacity.setValue(1); resultOpacity.setValue(0);
  }, [buildOpacity, resultOpacity]);

  const handleProceedToDetails = useCallback(() => { haptics.selection(); setPhase('details'); }, []);

  const handleSave = useCallback(async () => {
    if (!hexagramNumber || !hexagramData) return;
    haptics.success(); setPhase('saving');
    try {
      const readingId = Date.now().toString();
      const finalDate = new Date(selectedDate);
      finalDate.setHours(parseInt(selectedHour, 10) || 0, parseInt(selectedMinute, 10) || 0, 0, 0);
      const reading = {
        id: readingId, timestamp: finalDate.getTime(),
        hexagramNumber, hexagramName: hexagramData.name, hexagramChinese: hexagramData.chinese,
        lines, changingLines, futureHexagram, method: 'manual' as const,
        judgment: hexagramData.judgment,
        question: question.trim() || undefined, notes: notes.trim() || undefined,
      };
      await saveReading(reading);
      await updateWidgetData(reading);
      ProfileService.updateLastHexagram(hexagramNumber, hexagramData.name, hexagramData.chinese, hexagramData.symbol)
        .catch(err => logger.error('Profile hexagram update failed:', err));
      navigation.replace('ReadingDetail', {
        readingId, hexagramNumber, changingLines, futureHexagram, lines,
        question: question.trim() || undefined,
      });
    } catch (error) {
      logger.error('Failed to save manual reading:', error);
      haptics.error(); setPhase('details');
    }
  }, [hexagramNumber, hexagramData, lines, changingLines, futureHexagram, question, notes, navigation, selectedDate, selectedHour, selectedMinute]);

  const handleClose = useCallback(() => {
    if (lines.length > 0 && phase === 'building') {
      Alert.alert(t('addReading.discardTitle'), t('addReading.discardMessage'), [
        { text: t('addReading.keepBuilding'), style: 'cancel' },
        { text: t('addReading.discard'), style: 'destructive', onPress: () => navigation.goBack() },
      ]);
    } else { haptics.selection(); navigation.goBack(); }
  }, [lines.length, phase, navigation, t]);

  // --- Calendar ---

  const handleCalendarNav = useCallback((direction: 'prev' | 'next') => {
    haptics.selection();
    setCalendarMonth(prev => {
      const next = new Date(prev);
      const today = new Date();
      if (calendarZoom === 'day') {
        if (direction === 'prev') next.setMonth(next.getMonth() - 1);
        else {
          if (prev.getMonth() === today.getMonth() && prev.getFullYear() === today.getFullYear()) return prev;
          next.setMonth(next.getMonth() + 1);
        }
      } else if (calendarZoom === 'month') {
        if (direction === 'prev') next.setFullYear(next.getFullYear() - 1);
        else { if (prev.getFullYear() >= today.getFullYear()) return prev; next.setFullYear(next.getFullYear() + 1); }
      } else if (calendarZoom === 'year') {
        const ds = Math.floor(prev.getFullYear() / 10) * 10;
        if (direction === 'prev') next.setFullYear(ds - 10);
        else { if (ds + 10 > today.getFullYear()) return prev; next.setFullYear(ds + 10); }
      } else {
        const cs = Math.floor(prev.getFullYear() / 100) * 100;
        if (direction === 'prev') next.setFullYear(cs - 100);
        else { if (cs + 100 > today.getFullYear()) return prev; next.setFullYear(cs + 100); }
      }
      return next;
    });
  }, [calendarZoom]);

  const handleDaySelect = useCallback((date: Date) => {
    haptics.selection();
    const t = new Date(); t.setHours(23, 59, 59, 999);
    if (date > t) return;
    const nd = new Date(date); const now = new Date();
    nd.setHours(now.getHours(), now.getMinutes(), now.getSeconds());
    setSelectedDate(nd); setShowCalendar(false); setCalendarZoom('day');
  }, []);

  const handleMonthSelect = useCallback((idx: number) => {
    haptics.selection();
    setCalendarMonth(prev => { const n = new Date(prev); n.setMonth(idx); const t = new Date(); if (n > t) n.setTime(t.getTime()); return n; });
    setCalendarZoom('day');
  }, []);

  const handleYearSelect = useCallback((yr: number) => {
    haptics.selection();
    setCalendarMonth(prev => { const n = new Date(prev); n.setFullYear(yr); const t = new Date(); if (n > t) { n.setMonth(t.getMonth()); n.setFullYear(yr); } return n; });
    setCalendarZoom('month');
  }, []);

  const handleDecadeSelect = useCallback((ds: number) => {
    haptics.selection();
    setCalendarMonth(prev => { const n = new Date(prev); n.setFullYear(ds); return n; });
    setCalendarZoom('year');
  }, []);

  const handleCalendarTitlePress = useCallback(() => {
    haptics.selection();
    if (calendarZoom === 'day') setCalendarZoom('month');
    else if (calendarZoom === 'month') setCalendarZoom('year');
    else if (calendarZoom === 'year') setCalendarZoom('decade');
  }, [calendarZoom]);

  const isAtCurrentPeriod = useCallback(() => {
    const t = new Date();
    if (calendarZoom === 'day') return calendarMonth.getMonth() === t.getMonth() && calendarMonth.getFullYear() === t.getFullYear();
    if (calendarZoom === 'month') return calendarMonth.getFullYear() >= t.getFullYear();
    if (calendarZoom === 'year') return Math.floor(calendarMonth.getFullYear() / 10) * 10 + 9 >= t.getFullYear();
    return Math.floor(calendarMonth.getFullYear() / 100) * 100 + 99 >= t.getFullYear();
  }, [calendarMonth, calendarZoom]);

  const futureHexagramSummary = futureHexagram ? getHexagramSummary(futureHexagram) : null;

  // --- Line rendering (matches HexagramVisual proportions) ---

  const renderLine = (value: LineValue, isChanging: boolean) => {
    const color = isChanging ? dynamicTheme.colors.goldPrimary : dynamicTheme.colors.goldMuted;
    const isYang = value === LINE_YANG || value === LINE_OLD_YANG;

    if (isYang) {
      return <View style={{ width: HEX_LINE_WIDTH, height: HEX_LINE_HEIGHT, backgroundColor: color, borderRadius: HEX_LINE_HEIGHT / 2 }} />;
    }
    const seg = (HEX_LINE_WIDTH - HEX_GAP_IN_LINE) / 2;
    return (
      <View style={{ flexDirection: 'row', width: HEX_LINE_WIDTH, justifyContent: 'space-between' }}>
        <View style={{ width: seg, height: HEX_LINE_HEIGHT, backgroundColor: color, borderRadius: HEX_LINE_HEIGHT / 2 }} />
        <View style={{ width: seg, height: HEX_LINE_HEIGHT, backgroundColor: color, borderRadius: HEX_LINE_HEIGHT / 2 }} />
      </View>
    );
  };

  // --- Building Phase ---

  const renderBuildingPhase = () => (
    <View style={styles.buildContainer}>
      {/* Centered hexagram area */}
      <View style={styles.hexagramArea}>
        <Text style={styles.buildTitle}>
          {currentLineIndex === 0 ? t('addReading.buildYourHexagram') : t('addReading.lineOf', { current: currentLineIndex })}
        </Text>
        <Text style={styles.buildSubtitle}>
          {currentLineIndex === 0
            ? t('addReading.selectEachLine')
            : currentLineIndex < 6 ? t('addReading.buildingFromBottom') : t('addReading.markChangingLines')}
        </Text>

        <View style={styles.hexagramBuild}>
          {Array.from({ length: 6 }).map((_, i) => {
            const lineIndex = 5 - i; // top-to-bottom visual, bottom-to-top data
            const lineValue = lines[lineIndex];
            const isCurrent = lineIndex === currentLineIndex;
            const isChanging = lineValue === LINE_OLD_YANG || lineValue === LINE_OLD_YIN;

            return (
              <View key={i} style={styles.hexLineRow}>
                {/* Position indicator on LEFT — like TrigramDrawingCanvas */}
                <Text style={[
                  styles.hexLineIndicator,
                  lineValue !== undefined ? styles.hexLineIndicatorActive : styles.hexLineIndicatorInactive,
                  isCurrent && { color: dynamicTheme.colors.goldPrimary },
                ]}>
                  {lineIndex + 1}
                </Text>

                {/* Line */}
                {lineValue !== undefined ? (
                  renderLine(lineValue, isChanging)
                ) : (
                  <View style={[styles.hexLinePlaceholder, isCurrent && styles.hexLinePlaceholderCurrent]} />
                )}

                {/* Changing dot on RIGHT — like HexagramVisual */}
                {lineValue !== undefined ? (
                  <TouchableOpacity
                    onPress={() => handleToggleChanging(lineIndex)}
                    hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
                    activeOpacity={0.6}
                    accessibilityRole="switch"
                    accessibilityLabel={t('addReading.lineChanging', { number: lineIndex + 1 })}
                    accessibilityState={{ checked: isChanging }}
                    style={styles.hexDotTouch}
                  >
                    <View style={[
                      styles.hexDot,
                      isChanging ? styles.hexDotActive : styles.hexDotInactive,
                    ]} />
                  </TouchableOpacity>
                ) : (
                  <View style={styles.hexDotTouch}>
                    <View style={styles.hexDotPlaceholder} />
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </View>

      {/* Bottom: buttons + undo */}
      <View style={styles.bottomArea}>
        {/* Hint always reserves space from line 1+, visible from line 1 */}
        <Text style={[styles.changingHint, currentLineIndex === 0 && { opacity: 0 }]}>
          {t('addReading.tapDotsHint')}
        </Text>

        {currentLineIndex < 6 ? (
          <>
            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.lineBtn}
                onPress={() => handleAddLine(LINE_YANG)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={t('accessibility.yangSolidLine')}
              >
                <View style={styles.lineBtnPreview}>
                  <View style={{ width: 32, height: 3, backgroundColor: dynamicTheme.colors.goldMuted, borderRadius: 1.5 }} />
                </View>
                <Text style={styles.lineBtnLabel}>{t('common.yang')}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.lineBtn}
                onPress={() => handleAddLine(LINE_YIN)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={t('accessibility.yinBrokenLine')}
              >
                <View style={styles.lineBtnPreview}>
                  <View style={{ flexDirection: 'row', width: 32, justifyContent: 'space-between' }}>
                    <View style={{ width: 12, height: 3, backgroundColor: dynamicTheme.colors.goldMuted, borderRadius: 1.5 }} />
                    <View style={{ width: 12, height: 3, backgroundColor: dynamicTheme.colors.goldMuted, borderRadius: 1.5 }} />
                  </View>
                </View>
                <Text style={styles.lineBtnLabel}>{t('common.yin')}</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.undoButton, lines.length === 0 && { opacity: 0 }]}
              onPress={handleUndo}
              activeOpacity={0.7}
              disabled={lines.length === 0}
            >
              <Ionicons name="arrow-undo" size={16} color={dynamicTheme.colors.textTertiary} />
              <Text style={styles.undoText}>{t('common.undo')}</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TouchableOpacity style={styles.primaryButton} onPress={handleConfirmHexagram} activeOpacity={0.7}>
              <Text style={styles.primaryButtonText}>{t('common.continue')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.undoButton} onPress={handleUndo} activeOpacity={0.7}>
              <Ionicons name="arrow-undo" size={16} color={dynamicTheme.colors.textTertiary} />
              <Text style={styles.undoText}>{t('addReading.undoLastLine')}</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );

  // --- Recognized Phase ---

  const renderRecognizedPhase = () => (
    <Animated.View style={[styles.recognizedContainer, { opacity: resultOpacity }]}>
      {/* Centered hexagram info */}
      <View style={styles.recognizedCenter}>
        <Text style={styles.hexagramNumber}>{hexagramNumber}</Text>
        <HexagramVisual
          hexagramNumber={hexagramNumber!}
          size="medium"
          changingLines={changingLines}
          showChangingDots={changingLines.length > 0}
        />
        <Text style={styles.hexagramTitle}>{hexagramData?.name}</Text>
        <Text style={styles.hexagramChinese}>{hexagramData?.chinese} · {hexagramData?.pinyin}</Text>

        {changingLines.length > 0 && futureHexagramSummary && futureHexagram && (
          <View style={styles.transitionCard}>
            <Text style={styles.transitionLabel}>{t('addReading.changingLinesLabel', { lines: changingLines.join(', ') })}</Text>
            <View style={styles.transitionArrow}><Ionicons name="arrow-forward" size={16} color={dynamicTheme.colors.goldMuted} /></View>
            <Text style={styles.transitionNumber}>{futureHexagram}</Text>
            <HexagramVisual
              hexagramNumber={futureHexagram}
              size="small"
            />
            <Text style={styles.transitionTarget}>{futureHexagramSummary.name}</Text>
            <Text style={styles.transitionChinese}>{futureHexagramSummary.chinese} · {futureHexagramSummary.pinyin}</Text>
          </View>
        )}
      </View>

      {/* Buttons pinned to bottom */}
      <View style={styles.bottomArea}>
        <TouchableOpacity style={styles.primaryButton} onPress={handleProceedToDetails} activeOpacity={0.7}>
          <Text style={styles.primaryButtonText}>{t('addReading.addContextSave')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={handleSave} activeOpacity={0.7}>
          <Text style={styles.secondaryButtonText}>{t('addReading.saveWithoutContext')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tertiaryButton} onPress={handleReset} activeOpacity={0.7}>
          <Text style={styles.tertiaryButtonText}>{t('addReading.startOver')}</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );

  // --- Calendar Picker ---

  const renderCalendarPicker = () => {
    const today = new Date(); today.setHours(23, 59, 59, 999);
    const atCurrent = isAtCurrentPeriod();
    const cy = calendarMonth.getFullYear();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    let title = '';
    if (calendarZoom === 'day') title = calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    else if (calendarZoom === 'month') title = cy.toString();
    else if (calendarZoom === 'year') { const ds = Math.floor(cy / 10) * 10; title = `${ds}\u2013${ds + 9}`; }
    else { const cs = Math.floor(cy / 100) * 100; title = `${cs}\u2013${cs + 99}`; }

    return (
      <View style={styles.calContainer}>
        <View style={styles.calHeader}>
          <TouchableOpacity onPress={() => handleCalendarNav('prev')} style={styles.calNav} activeOpacity={0.7}>
            <Ionicons name="chevron-back" size={20} color={dynamicTheme.colors.goldMuted} />
          </TouchableOpacity>
          <TouchableOpacity onPress={calendarZoom !== 'decade' ? handleCalendarTitlePress : undefined} activeOpacity={calendarZoom !== 'decade' ? 0.7 : 1} style={styles.calTitleBtn}>
            <Text style={styles.calTitle}>{title}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleCalendarNav('next')} style={styles.calNav} activeOpacity={0.7} disabled={atCurrent}>
            <Ionicons name="chevron-forward" size={20} color={atCurrent ? dynamicTheme.colors.border : dynamicTheme.colors.goldMuted} />
          </TouchableOpacity>
        </View>

        {calendarZoom === 'day' && (() => {
          const days = generateCalendarDays(cy, calendarMonth.getMonth(), localeStartDay);
          const allDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
          const weekDays = [...allDays.slice(localeStartDay), ...allDays.slice(0, localeStartDay)];
          return (
            <>
              <View style={styles.calWeekRow}>
                {weekDays.map((d, i) => <View key={i} style={styles.calWeekCell}><Text style={styles.calWeekText}>{d}</Text></View>)}
              </View>
              <View style={styles.calGrid}>
                {days.map((day, idx) => {
                  const isFuture = day.date > today;
                  const isSelected = selectedDate.toDateString() === day.date.toDateString();
                  return (
                    <TouchableOpacity key={idx}
                      style={[styles.calDayCell, !day.isCurrentMonth && styles.calCellMuted, day.isToday && styles.calCellToday, isSelected && styles.calCellSelected]}
                      onPress={() => handleDaySelect(day.date)} activeOpacity={isFuture ? 1 : 0.7} disabled={isFuture || !day.isCurrentMonth}
                    >
                      <Text style={[styles.calCellText, !day.isCurrentMonth && styles.calTextMuted, day.isToday && styles.calTextGold, isSelected && styles.calTextSelected, isFuture && styles.calTextDisabled]}>
                        {day.date.getDate()}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          );
        })()}

        {calendarZoom === 'month' && (
          <View style={styles.calBigGrid}>
            {monthNames.map((name, idx) => {
              const isFuture = new Date(cy, idx + 1, 0) > today;
              const isCurr = idx === new Date().getMonth() && cy === new Date().getFullYear();
              return (
                <TouchableOpacity key={idx} style={[styles.calBigCell, isCurr && styles.calCellToday]} onPress={() => handleMonthSelect(idx)} activeOpacity={isFuture ? 1 : 0.7} disabled={isFuture}>
                  <Text style={[styles.calBigText, isFuture && styles.calTextDisabled, isCurr && styles.calTextGold]}>{name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {calendarZoom === 'year' && (() => {
          const ds = Math.floor(cy / 10) * 10;
          return (
            <View style={styles.calBigGrid}>
              {Array.from({ length: 12 }, (_, i) => ds - 1 + i).map(yr => {
                const isFuture = yr > today.getFullYear();
                const isOut = yr < ds || yr > ds + 9;
                const isCurr = yr === new Date().getFullYear();
                return (
                  <TouchableOpacity key={yr} style={[styles.calBigCell, isOut && styles.calCellMuted, isCurr && styles.calCellToday]} onPress={() => handleYearSelect(yr)} activeOpacity={isFuture ? 1 : 0.7} disabled={isFuture}>
                    <Text style={[styles.calBigText, isOut && styles.calTextMuted, isFuture && styles.calTextDisabled, isCurr && styles.calTextGold]}>{yr}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          );
        })()}

        {calendarZoom === 'decade' && (() => {
          const cs = Math.floor(cy / 100) * 100;
          return (
            <View style={styles.calBigGrid}>
              {Array.from({ length: 12 }, (_, i) => cs - 10 + i * 10).map(dec => {
                const isFuture = dec > today.getFullYear();
                const isOut = dec < cs || dec >= cs + 100;
                const isCurr = cy >= dec && cy < dec + 10;
                return (
                  <TouchableOpacity key={dec} style={[styles.calBigCell, isOut && styles.calCellMuted, isCurr && styles.calCellToday]} onPress={() => handleDecadeSelect(dec)} activeOpacity={isFuture ? 1 : 0.7} disabled={isFuture}>
                    <Text style={[styles.calBigTextSm, isOut && styles.calTextMuted, isFuture && styles.calTextDisabled, isCurr && styles.calTextGold]}>{dec}{'\u2013'}{'\n'}{dec + 9}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          );
        })()}
      </View>
    );
  };

  // --- Details Phase ---

  const renderDetailsPhase = () => {
    const isToday = selectedDate.toDateString() === new Date().toDateString();
    const fmtDate = isToday ? t('common.today') : selectedDate.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

    return (
      <KeyboardAvoidingView style={styles.flex1} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={100}>
        <ScrollView contentContainerStyle={styles.detailsContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View style={styles.detailsHeader}>
            <HexagramVisual hexagramNumber={hexagramNumber!} size="small" changingLines={changingLines} showChangingDots={changingLines.length > 0} futureHexagramNumber={futureHexagram ?? undefined} />
            <View style={styles.detailsHeaderText}>
              <Text style={styles.detailsName}>{hexagramNumber}. {hexagramData?.name}</Text>
              <Text style={styles.detailsChinese}>{hexagramData?.chinese} {hexagramData?.pinyin}</Text>
            </View>
          </View>

          <View style={styles.dateTimeRow}>
            <View style={[styles.fieldContainer, { flex: 1 }]}>
              <Text style={styles.fieldLabel}>{t('addReading.date')}</Text>
              <TouchableOpacity style={styles.dateButton} onPress={() => { haptics.selection(); if (!showCalendar) { setCalendarMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)); setCalendarZoom('day'); } setShowCalendar(!showCalendar); }} activeOpacity={0.7}>
                <Ionicons name="calendar-outline" size={18} color={dynamicTheme.colors.goldMuted} />
                <Text style={styles.dateButtonText}>{fmtDate}</Text>
                <Ionicons name={showCalendar ? 'chevron-up' : 'chevron-down'} size={16} color={dynamicTheme.colors.textTertiary} />
              </TouchableOpacity>
            </View>
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>{t('addReading.time')}</Text>
              <View style={styles.timeInput}>
                <Ionicons name="time-outline" size={18} color={dynamicTheme.colors.goldMuted} />
                <TextInput
                  style={styles.timeDigit}
                  value={selectedHour}
                  onChangeText={(v) => { const n = v.replace(/[^0-9]/g, '').slice(0, 2); setSelectedHour(n); }}
                  onBlur={() => { const h = Math.min(23, Math.max(0, parseInt(selectedHour, 10) || 0)); setSelectedHour(h.toString().padStart(2, '0')); }}
                  keyboardType="number-pad"
                  maxLength={2}
                  selectTextOnFocus
                />
                <Text style={styles.timeSeparator}>:</Text>
                <TextInput
                  style={styles.timeDigit}
                  value={selectedMinute}
                  onChangeText={(v) => { const n = v.replace(/[^0-9]/g, '').slice(0, 2); setSelectedMinute(n); }}
                  onBlur={() => { const m = Math.min(59, Math.max(0, parseInt(selectedMinute, 10) || 0)); setSelectedMinute(m.toString().padStart(2, '0')); }}
                  keyboardType="number-pad"
                  maxLength={2}
                  selectTextOnFocus
                />
              </View>
            </View>
          </View>
          {showCalendar && renderCalendarPicker()}

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>{t('addReading.question')}</Text>
            <TextInput style={styles.textInput} value={question} onChangeText={setQuestion} placeholder={t('addReading.questionPlaceholder')} placeholderTextColor={dynamicTheme.colors.textTertiary} multiline maxLength={500} textAlignVertical="top" />
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>{t('addReading.notes')}</Text>
            <TextInput style={[styles.textInput, styles.notesInput]} value={notes} onChangeText={setNotes} placeholder={t('addReading.notesPlaceholder')} placeholderTextColor={dynamicTheme.colors.textTertiary} multiline maxLength={2000} textAlignVertical="top" />
          </View>

          <TouchableOpacity style={styles.saveButton} onPress={handleSave} activeOpacity={0.7} disabled={phase === 'saving'}>
            <Text style={styles.saveButtonText}>{phase === 'saving' ? t('common.saving') : t('addReading.saveReading')}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  };

  // --- Main Render ---

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.screenHeader}>
        <TouchableOpacity onPress={handleClose} style={styles.closeButton} activeOpacity={0.7} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="close" size={28} color={dynamicTheme.colors.goldMuted} />
        </TouchableOpacity>
        <Text style={styles.screenTitle}>{t('addReading.title')}</Text>
        <View style={styles.closeButton} />
      </View>

      {phase === 'building' && renderBuildingPhase()}
      {phase === 'recognized' && renderRecognizedPhase()}
      {(phase === 'details' || phase === 'saving') && renderDetailsPhase()}
    </SafeAreaView>
  );
}

// --- Styles ---

const createStyles = (theme: ReturnType<typeof import('../../design/theme').createTheme>) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background },
    flex1: { flex: 1 },
    screenHeader: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.relaxed, paddingVertical: theme.spacing.compact,
    },
    closeButton: { width: theme.touchTarget.min, height: theme.touchTarget.min, alignItems: 'center', justifyContent: 'center' },
    screenTitle: { fontFamily: theme.typography.fontFamily.serif, fontSize: theme.typography.fontSize.bodyL, color: theme.colors.goldPrimary },

    // --- Building phase ---
    buildContainer: { flex: 1 },
    hexagramArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    buildTitle: {
      fontFamily: theme.typography.fontFamily.serif, fontSize: theme.typography.fontSize.headlineS,
      color: theme.colors.textPrimary, marginBottom: theme.spacing.tight,
    },
    buildSubtitle: {
      fontFamily: theme.typography.fontFamily.sans, fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textSecondary, marginBottom: theme.spacing.spacious,
    },
    hexagramBuild: {
      // No extra wrapper styles needed — rows handle their own layout
    },
    hexLineRow: {
      flexDirection: 'row', alignItems: 'center',
      height: HEX_LINE_HEIGHT + HEX_LINE_GAP,
      marginBottom: HEX_LINE_GAP,
    },
    hexLineIndicator: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      textAlign: 'right',
      width: 24,
      marginRight: HEX_DOT_SPACING,
      letterSpacing: theme.typography.letterSpacing.wide,
    },
    hexLineIndicatorActive: { color: theme.colors.textTertiary },
    hexLineIndicatorInactive: { color: theme.colors.textTertiary, opacity: 0.3 },
    hexLinePlaceholder: {
      width: HEX_LINE_WIDTH, height: HEX_LINE_HEIGHT,
      borderWidth: 1, borderColor: theme.colors.border, borderStyle: 'dashed',
      borderRadius: HEX_LINE_HEIGHT / 2, opacity: 0.3,
    },
    hexLinePlaceholderCurrent: {
      borderColor: theme.colors.goldMuted, opacity: 0.6,
    },
    hexDotTouch: {
      width: HEX_DOT_SIZE + HEX_DOT_SPACING * 2 + 8,
      height: HEX_DOT_SIZE + 20,
      alignItems: 'center', justifyContent: 'center',
    },
    hexDot: { width: HEX_DOT_SIZE, height: HEX_DOT_SIZE, borderRadius: HEX_DOT_SIZE / 2 },
    hexDotActive: { backgroundColor: theme.colors.goldPrimary },
    hexDotInactive: { borderWidth: 1, borderColor: theme.colors.goldMuted, borderStyle: 'dashed', backgroundColor: 'transparent' },
    hexDotPlaceholder: { width: HEX_DOT_SIZE, height: HEX_DOT_SIZE, borderRadius: HEX_DOT_SIZE / 2, borderWidth: 1, borderColor: theme.colors.border, borderStyle: 'dashed', opacity: 0.2 },

    // --- Bottom area ---
    bottomArea: { paddingHorizontal: theme.spacing.relaxed, paddingBottom: theme.spacing.compact, gap: theme.spacing.compact },
    buttonRow: { flexDirection: 'row', gap: theme.spacing.compact },
    lineBtn: {
      flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
      gap: theme.spacing.compact, backgroundColor: theme.colors.surface,
      borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.medium,
      paddingVertical: theme.spacing.default,
    },
    lineBtnPreview: { alignItems: 'center', justifyContent: 'center', width: 40 },
    lineBtnLabel: {
      fontFamily: theme.typography.fontFamily.sans, fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.medium, color: theme.colors.textPrimary,
    },
    undoButton: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
      gap: theme.spacing.tight, paddingVertical: theme.spacing.default,
    },
    undoText: { fontFamily: theme.typography.fontFamily.sans, fontSize: theme.typography.fontSize.bodyS, color: theme.colors.textTertiary },
    changingHint: { fontFamily: theme.typography.fontFamily.sans, fontSize: theme.typography.fontSize.bodyS, color: theme.colors.textTertiary, textAlign: 'center', marginBottom: theme.spacing.compact },

    // --- Recognized phase ---
    recognizedContainer: { flex: 1 },
    recognizedCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: theme.spacing.relaxed },
    hexagramNumber: { fontFamily: theme.typography.fontFamily.serif, fontSize: theme.typography.fontSize.headlineS, color: theme.colors.goldPrimary, marginBottom: theme.spacing.default },
    hexagramTitle: { fontFamily: theme.typography.fontFamily.serif, fontSize: theme.typography.fontSize.headlineM, color: theme.colors.textPrimary, textAlign: 'center', marginBottom: theme.spacing.tight, marginTop: theme.spacing.default },
    hexagramChinese: { fontFamily: theme.typography.fontFamily.sans, fontSize: theme.typography.fontSize.bodyM, color: theme.colors.goldMuted, textAlign: 'center', marginBottom: theme.spacing.spacious },
    transitionCard: { alignItems: 'center', backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.medium, paddingVertical: theme.spacing.default, paddingHorizontal: theme.spacing.relaxed, width: '100%' },
    transitionLabel: { fontFamily: theme.typography.fontFamily.sans, fontSize: theme.typography.fontSize.detailS, color: theme.colors.goldMuted, textTransform: 'uppercase', letterSpacing: theme.typography.letterSpacing.wide, marginBottom: theme.spacing.compact },
    transitionArrow: { marginBottom: theme.spacing.compact },
    transitionNumber: { fontFamily: theme.typography.fontFamily.serif, fontSize: theme.typography.fontSize.bodyM, color: theme.colors.goldPrimary, marginBottom: theme.spacing.tight },
    transitionTarget: { fontFamily: theme.typography.fontFamily.serif, fontSize: theme.typography.fontSize.bodyL, color: theme.colors.textPrimary, textAlign: 'center', marginTop: theme.spacing.tight },
    transitionChinese: { fontFamily: theme.typography.fontFamily.sans, fontSize: theme.typography.fontSize.bodyS, color: theme.colors.goldMuted, marginTop: 2 },
    primaryButton: { backgroundColor: theme.colors.goldPrimary, borderRadius: theme.radius.medium, paddingVertical: theme.spacing.default, alignItems: 'center' },
    primaryButtonText: { fontFamily: theme.typography.fontFamily.sans, fontSize: theme.typography.fontSize.bodyM, fontWeight: theme.typography.fontWeight.semibold, color: theme.colors.background },
    secondaryButton: { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.medium, paddingVertical: theme.spacing.default, alignItems: 'center' },
    secondaryButtonText: { fontFamily: theme.typography.fontFamily.sans, fontSize: theme.typography.fontSize.bodyM, fontWeight: theme.typography.fontWeight.medium, color: theme.colors.textPrimary },
    tertiaryButton: { paddingVertical: theme.spacing.default, alignItems: 'center' },
    tertiaryButtonText: { fontFamily: theme.typography.fontFamily.sans, fontSize: theme.typography.fontSize.bodyS, color: theme.colors.textTertiary },

    // --- Details phase ---
    detailsContent: { paddingHorizontal: theme.spacing.relaxed, paddingTop: theme.spacing.default, paddingBottom: theme.spacing.vast },
    detailsHeader: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.default, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.medium, padding: theme.spacing.default, marginBottom: theme.spacing.spacious },
    detailsHeaderText: { flex: 1 },
    detailsName: { fontFamily: theme.typography.fontFamily.serif, fontSize: theme.typography.fontSize.bodyL, color: theme.colors.textPrimary, marginBottom: 2 },
    detailsChinese: { fontFamily: theme.typography.fontFamily.sans, fontSize: theme.typography.fontSize.bodyS, color: theme.colors.goldMuted },
    fieldContainer: { marginBottom: theme.spacing.relaxed },
    fieldLabel: { fontFamily: theme.typography.fontFamily.sans, fontSize: theme.typography.fontSize.detailS, fontWeight: theme.typography.fontWeight.semibold, color: theme.colors.textTertiary, textTransform: 'uppercase', letterSpacing: theme.typography.letterSpacing.wide, marginBottom: theme.spacing.compact },
    textInput: { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.medium, padding: theme.spacing.default, fontFamily: theme.typography.fontFamily.sans, fontSize: theme.typography.fontSize.bodyM, color: theme.colors.textPrimary, minHeight: 48 },
    notesInput: { minHeight: 120 },
    dateTimeRow: { flexDirection: 'row', gap: theme.spacing.compact },
    dateButton: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.compact, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.medium, paddingVertical: theme.spacing.compact, paddingHorizontal: theme.spacing.default, height: 48 },
    dateButtonText: { flex: 1, fontFamily: theme.typography.fontFamily.sans, fontSize: theme.typography.fontSize.bodyM, color: theme.colors.textPrimary },
    timeInput: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.compact, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.medium, paddingHorizontal: theme.spacing.default, height: 48 },
    timeDigit: { fontFamily: theme.typography.fontFamily.sans, fontSize: theme.typography.fontSize.bodyM, color: theme.colors.textPrimary, textAlign: 'center', width: 28, padding: 0 },
    timeSeparator: { fontFamily: theme.typography.fontFamily.sans, fontSize: theme.typography.fontSize.bodyM, color: theme.colors.textTertiary },
    saveButton: { backgroundColor: theme.colors.goldPrimary, borderRadius: theme.radius.medium, paddingVertical: theme.spacing.default, alignItems: 'center', marginTop: theme.spacing.default },
    saveButtonText: { fontFamily: theme.typography.fontFamily.sans, fontSize: theme.typography.fontSize.bodyM, fontWeight: theme.typography.fontWeight.semibold, color: theme.colors.background },

    // --- Calendar ---
    calContainer: { marginTop: theme.spacing.tight, marginBottom: theme.spacing.default, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.medium, overflow: 'hidden' },
    calHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: theme.spacing.compact, paddingVertical: theme.spacing.compact },
    calNav: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
    calTitleBtn: { paddingHorizontal: theme.spacing.compact, paddingVertical: theme.spacing.tight },
    calTitle: { fontFamily: theme.typography.fontFamily.serif, fontSize: theme.typography.fontSize.bodyM, color: theme.colors.goldPrimary },
    calWeekRow: { flexDirection: 'row', paddingHorizontal: theme.spacing.tight },
    calWeekCell: { flex: 1, alignItems: 'center', paddingBottom: theme.spacing.tight },
    calWeekText: { fontFamily: theme.typography.fontFamily.sans, fontSize: theme.typography.fontSize.detailS, color: theme.colors.textTertiary, fontWeight: theme.typography.fontWeight.semibold },
    calGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: theme.spacing.tight, paddingBottom: theme.spacing.compact },
    calDayCell: { width: `${100 / 7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center', borderRadius: theme.radius.subtle },
    calCellMuted: { opacity: 0.25 },
    calCellToday: { backgroundColor: theme.colors.background },
    calCellSelected: { backgroundColor: theme.colors.goldPrimary },
    calCellText: { fontFamily: theme.typography.fontFamily.sans, fontSize: theme.typography.fontSize.bodyS, color: theme.colors.textSecondary },
    calTextMuted: { color: theme.colors.textTertiary },
    calTextGold: { color: theme.colors.goldPrimary, fontWeight: theme.typography.fontWeight.bold },
    calTextSelected: { color: theme.colors.background, fontWeight: theme.typography.fontWeight.bold },
    calTextDisabled: { color: theme.colors.border },
    calBigGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: theme.spacing.compact, paddingBottom: theme.spacing.compact },
    calBigCell: { width: '25%', aspectRatio: 1.2, alignItems: 'center', justifyContent: 'center', borderRadius: theme.radius.subtle },
    calBigText: { fontFamily: theme.typography.fontFamily.sans, fontSize: theme.typography.fontSize.bodyM, color: theme.colors.textSecondary },
    calBigTextSm: { fontFamily: theme.typography.fontFamily.sans, fontSize: theme.typography.fontSize.bodyS, color: theme.colors.textSecondary, textAlign: 'center', lineHeight: theme.typography.fontSize.bodyS * 1.4 },
  });
