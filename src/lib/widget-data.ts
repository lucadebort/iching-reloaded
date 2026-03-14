/**
 * Widget Data Sharing
 * Manages data sharing between React Native app and native iOS widget
 * via App Groups UserDefaults (readable by WidgetKit extension)
 */

import { Platform } from 'react-native';
import SharedGroupPreferences from 'react-native-shared-group-preferences';
import { Reading } from './storage';
import { getHexagramSummary } from './hexagram-loader';
import { getHexagramLines } from './hexagram-lookup';
import { parseOracleResponse } from '../utils/parseOracleResponse';
import { reloadAllTimelines } from '../../modules/widget-reload';
import { logger } from '../utils/logger';

const APP_GROUP = 'group.com.synchronicity.iching';
const WIDGET_DATA_KEY = 'widgetData';

/** Data structure shared with the native iOS widget via UserDefaults */
export interface NativeWidgetData {
  readingId: string;
  hexagramNumber: number;
  hexagramName: string;
  hexagramChinese: string;
  hexagramPinyin: string;
  hexagramSymbol: string;
  /** 6 booleans bottom-to-top: true = yang (solid), false = yin (broken) */
  lines: boolean[];
  /** 1-indexed line positions (1 = bottom) that are changing */
  changingLines: number[];
  judgment: string;
  mantra: string | null;
  timestamp: number;
}

/**
 * Extract the Oracle essence from an AI interpretation string.
 * Returns null if no interpretation or no essence section found.
 */
function extractEssence(aiInterpretation?: string): string | null {
  if (!aiInterpretation) return null;
  const sections = parseOracleResponse(aiInterpretation);
  const essenceSection = sections.find(s => s.type === 'essence');
  return essenceSection?.content || null;
}

/**
 * Update widget with latest reading data.
 * Writes to App Groups UserDefaults so the native WidgetKit extension can read it.
 */
export const updateWidgetData = async (reading: Reading): Promise<void> => {
  if (Platform.OS !== 'ios') return;

  try {
    const summary = getHexagramSummary(reading.hexagramNumber);
    const widgetData: NativeWidgetData = {
      readingId: reading.id,
      hexagramNumber: reading.hexagramNumber,
      hexagramName: reading.hexagramName,
      hexagramChinese: reading.hexagramChinese,
      hexagramPinyin: summary?.pinyin || '',
      hexagramSymbol: summary?.symbol || '',
      lines: getHexagramLines(reading.hexagramNumber),
      changingLines: reading.changingLines,
      judgment: reading.judgment,
      mantra: extractEssence(reading.aiInterpretation),
      timestamp: reading.timestamp,
    };

    await SharedGroupPreferences.setItem(
      WIDGET_DATA_KEY,
      JSON.stringify(widgetData),
      APP_GROUP,
    );

    // Trigger widget timeline reload so the widget refreshes immediately
    reloadAllTimelines();

    logger.success('Widget data updated:', widgetData.hexagramNumber);
  } catch (error) {
    logger.fail('Failed to update widget data:', error);
  }
};

/**
 * Get current widget data (for debugging)
 */
export const getWidgetData = async (): Promise<NativeWidgetData | null> => {
  if (Platform.OS !== 'ios') return null;

  try {
    const data = await SharedGroupPreferences.getItem(WIDGET_DATA_KEY, APP_GROUP);
    return data ? JSON.parse(data as string) : null;
  } catch (error) {
    logger.error('Error getting widget data:', error);
    return null;
  }
};

/**
 * Clear widget data (used during account deletion / sign out)
 */
export const clearWidgetData = async (): Promise<void> => {
  if (Platform.OS !== 'ios') return;

  try {
    await SharedGroupPreferences.setItem(WIDGET_DATA_KEY, '', APP_GROUP);
    logger.success('Widget data cleared');
  } catch (error) {
    logger.error('Error clearing widget data:', error);
  }
};
