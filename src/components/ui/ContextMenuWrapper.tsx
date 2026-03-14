/**
 * ContextMenuWrapper - 3D Touch / Haptic Touch Preview
 * Uses native MenuView in production builds, ActionSheet in Expo Go
 */

import React, { useCallback, PropsWithChildren } from 'react';
import { Platform, Share, ActionSheetIOS, Alert, Pressable, TouchableOpacity } from 'react-native';
import { logger } from '../../utils/logger';
import { useTranslation } from 'react-i18next';
import i18n from '../../i18n';
import { TouchableOpacity as GHTouchableOpacity } from 'react-native-gesture-handler';
import Constants from 'expo-constants';
import { haptics } from '../../design/haptics';
import { getHexagramSummary } from '../../lib/hexagram-loader';

// Check if we're running in Expo Go (development) or a standalone build
const isExpoGo = Constants.appOwnership === 'expo';

// Conditionally import native menu (only works in production builds)
let MenuView: any = null;
if (!isExpoGo) {
  try {
    MenuView = require('@react-native-menu/menu').MenuView;
  } catch (e) {
    // Native menu not available, will use fallback
  }
}

interface ContextMenuAction {
  id: string;
  title: string;
  subtitle?: string;
  destructive?: boolean;
}

interface HexagramContextMenuProps extends PropsWithChildren {
  hexagramNumber: number;
  hexagramName?: string;
  changingLines?: number[];
  futureHexagramNumber?: number | null;
  onViewDetails?: () => void;
  onShare?: () => void;
  additionalActions?: ContextMenuAction[];
  disabled?: boolean;
}

/**
 * Generates shareable text for a hexagram
 */
function generateShareText(
  hexagramNumber: number,
  changingLines: number[] = [],
  futureHexagramNumber?: number | null
): string {
  const hexagram = getHexagramSummary(hexagramNumber);
  if (!hexagram) return '';
  
  let text = `${hexagram.symbol}\n`;
  text += `${i18n.t('contextMenu.shareTitle', { number: hexagramNumber, name: hexagram.name })}\n`;
  text += `${hexagram.chinese} · ${hexagram.pinyin}\n\n`;

  if (changingLines.length > 0 && futureHexagramNumber) {
    const futureHex = getHexagramSummary(futureHexagramNumber);
    if (futureHex) {
      text += `\n\n─────────────────\n`;
      text += `${i18n.t('contextMenu.changingLines', { lines: changingLines.join(', ') })}\n`;
      text += `→ ${i18n.t('contextMenu.transformsTo', { name: `${futureHex.symbol} ${futureHexagramNumber}. ${futureHex.name}` })}`;
    }
  }

  return text;
}

/**
 * Wraps children with long-press context menu using ActionSheet
 */
export function HexagramContextMenu({
  children,
  hexagramNumber,
  hexagramName,
  changingLines = [],
  futureHexagramNumber,
  onViewDetails,
  onShare,
  additionalActions = [],
  disabled = false,
}: HexagramContextMenuProps) {
  const hexagram = getHexagramSummary(hexagramNumber);
  const { t } = useTranslation();

  const handleShare = useCallback(async () => {
    haptics.selection();
    
    const shareText = generateShareText(hexagramNumber, changingLines, futureHexagramNumber);
    
    try {
      if (Platform.OS === 'ios') {
        await Share.share({
          message: shareText,
        });
      } else {
        await Share.share({
          message: shareText,
          title: t('contextMenu.shareTitle', { number: hexagramNumber, name: hexagram?.name || '' }),
        });
      }

      onShare?.();
    } catch (error) {
      // User cancelled or error
      logger.debug('Share cancelled or failed:', error);
    }
  }, [hexagramNumber, changingLines, futureHexagramNumber, hexagram, onShare]);

  const showContextMenu = useCallback(() => {
    haptics.medium();
    
    const options = [t('contextMenu.viewDetails'), t('contextMenu.share'), t('contextMenu.cancel')];
    const cancelButtonIndex = 2;
    const menuTitle = hexagram ? `${hexagram.chinese} · ${hexagram.pinyin}` : t('contextMenu.hexagramFallback', { number: hexagramNumber });

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          title: menuTitle,
          message: hexagram?.name,
          options,
          cancelButtonIndex,
        },
        (buttonIndex) => {
          if (buttonIndex === 0) {
            onViewDetails?.();
          } else if (buttonIndex === 1) {
            handleShare();
          }
        }
      );
    } else {
      // Android fallback using Alert
      Alert.alert(
        menuTitle,
        hexagram?.name,
        [
          { text: t('contextMenu.viewDetails'), onPress: onViewDetails },
          { text: t('contextMenu.share'), onPress: handleShare },
          { text: t('contextMenu.cancel'), style: 'cancel' },
        ]
      );
    }
  }, [hexagramNumber, hexagram, onViewDetails, handleShare]);

  if (disabled) {
    return <>{children}</>;
  }

  // Use native MenuView in production builds (better 3D Touch / Haptic Touch support)
  if (MenuView && !isExpoGo) {
    const menuActions = [
      {
        id: 'view',
        title: t('contextMenu.viewDetails'),
        image: Platform.select({ ios: 'eye', default: undefined }),
      },
      {
        id: 'share',
        title: t('contextMenu.share'),
        image: Platform.select({ ios: 'square.and.arrow.up', default: undefined }),
      },
    ];

    return (
      <Pressable
        onPress={onViewDetails}
        accessibilityRole="button"
        accessibilityLabel={t('contextMenu.hexagramA11y', { number: hexagramNumber, name: hexagram?.name || '' })}
      >
        <MenuView
          title={hexagram ? `${hexagram.chinese} · ${hexagram.pinyin}` : t('contextMenu.hexagramFallback', { number: hexagramNumber })}
          onPressAction={({ nativeEvent }: { nativeEvent: { event: string } }) => {
            haptics.selection();
            if (nativeEvent.event === 'view') {
              onViewDetails?.();
            } else if (nativeEvent.event === 'share') {
              handleShare();
            }
          }}
          actions={menuActions}
          shouldOpenOnLongPress={true}
          style={{ flex: 1 }}
        >
          {children}
        </MenuView>
      </Pressable>
    );
  }

  // Fallback to ActionSheet for Expo Go
  return (
    <Pressable
      onLongPress={showContextMenu}
      delayLongPress={500}
      onPress={onViewDetails}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
      accessibilityRole="button"
      accessibilityLabel={t('contextMenu.hexagramA11y', { number: hexagramNumber, name: hexagram?.name || '' })}
    >
      {children}
    </Pressable>
  );
}

/**
 * Simple share function for use outside context menu
 */
export async function shareHexagram(
  hexagramNumber: number,
  changingLines: number[] = [],
  futureHexagramNumber?: number | null
): Promise<boolean> {
  const hexagram = getHexagramSummary(hexagramNumber);
  const shareText = generateShareText(hexagramNumber, changingLines, futureHexagramNumber);
  
  try {
    haptics.selection();
    
    if (Platform.OS === 'ios') {
      await Share.share({
        message: shareText,
      });
    } else {
      await Share.share({
        message: shareText,
        title: i18n.t('contextMenu.shareTitle', { number: hexagramNumber, name: hexagram?.name || '' }),
      });
    }

    return true;
  } catch (error) {
    logger.debug('Share cancelled or failed:', error);
    return false;
  }
}

/**
 * Share a complete reading
 */
export async function shareReading(
  hexagramNumber: number,
  hexagramName: string,
  changingLines: number[],
  futureHexagramNumber: number | null,
  notes?: string,
  timestamp?: number
): Promise<boolean> {
  const hexagram = getHexagramSummary(hexagramNumber);
  if (!hexagram) return false;
  
  let text = `🔮 ${i18n.t('contextMenu.readingTitle')}\n`;

  if (timestamp) {
    const date = new Date(timestamp);
    text += `${date.toLocaleDateString(i18n.language)}\n`;
  }

  text += `\n${hexagram.symbol}\n`;
  text += `${i18n.t('contextMenu.shareTitle', { number: hexagramNumber, name: hexagram.name })}\n`;
  text += `${hexagram.chinese} · ${hexagram.pinyin}\n`;

  if (changingLines.length > 0) {
    text += `\n───────────────────\n`;
    text += `${i18n.t('contextMenu.changingLines', { lines: changingLines.join(', ') })}\n`;

    if (futureHexagramNumber) {
      const futureHex = getHexagramSummary(futureHexagramNumber);
      if (futureHex) {
        text += `\n→ ${i18n.t('contextMenu.transformsTo', { name: '' })}:\n`;
        text += `${futureHex.symbol}\n`;
        text += `${i18n.t('contextMenu.shareTitle', { number: futureHexagramNumber, name: futureHex.name })}\n`;
        text += `${futureHex.chinese} · ${futureHex.pinyin}\n`;
      }
    }
  }

  if (notes) {
    text += `\n───────────────────\n`;
    text += `${i18n.t('contextMenu.notes')}\n${notes}\n`;
  }

  text += `\n— ${i18n.t('contextMenu.generatedWith')}`;

  try {
    haptics.selection();

    if (Platform.OS === 'ios') {
      await Share.share({
        message: text,
      });
    } else {
      await Share.share({
        message: text,
        title: i18n.t('contextMenu.readingShareTitle', { name: hexagramName }),
      });
    }
    
    return true;
  } catch (error) {
    logger.debug('Share cancelled or failed:', error);
    return false;
  }
}
