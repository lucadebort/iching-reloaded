/**
 * GameTutorialSheet — reusable "How to Play" bottom sheet for interactive games.
 * Shows automatically on first launch; reopenable via the ? button in the header.
 *
 * Layout:
 *   drag handle
 *   HOW TO PLAY  (uppercase label)
 *   [game name]  (serif subtitle)
 *   ─────────────────────────────
 *   [animated illustration — 160px]
 *   ─────────────────────────────
 *   · instruction 1
 *   · instruction 2
 *   · instruction 3
 *   [     Let's Play     ]  (gold CTA)
 */

import React, { useCallback, useMemo, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { BottomSheetModal, BottomSheetBackdrop, BottomSheetView } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';

interface GameTutorialSheetProps {
  isOpen: boolean;
  onClose: () => void;
  gameTitle: string;
  animation: React.ReactNode;
  instructions: string[];
  sheetTitle?: string;
  ctaLabel?: string;
}

export function GameTutorialSheet({
  isOpen,
  onClose,
  gameTitle,
  animation,
  instructions,
  sheetTitle,
  ctaLabel,
}: GameTutorialSheetProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const styles = useMemo(() => createStyles(theme), [theme]);

  useEffect(() => {
    if (isOpen) {
      bottomSheetRef.current?.present();
    } else {
      bottomSheetRef.current?.dismiss();
    }
  }, [isOpen]);

  const handleDismiss = useCallback(() => {
    onClose();
  }, [onClose]);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.65}
        pressBehavior="close"
      />
    ),
    [],
  );

  const renderHandle = useCallback(
    () => (
      <View style={styles.handleContainer}>
        <View style={styles.handle} />
      </View>
    ),
    [styles],
  );

  return (
    <BottomSheetModal
      ref={bottomSheetRef}
      enableDynamicSizing
      onDismiss={handleDismiss}
      enablePanDownToClose
      topInset={insets.top}
      backdropComponent={renderBackdrop}
      handleComponent={renderHandle}
      backgroundStyle={styles.background}
    >
      <BottomSheetView>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.label}>{sheetTitle ?? t('tutorial.howToPlay')}</Text>
          <Text style={styles.gameTitle}>{gameTitle}</Text>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Animation area */}
        <View style={styles.animationContainer}>{animation}</View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Instructions */}
        <View style={styles.instructionsContainer}>
          {instructions.map((instruction, i) => (
            <View key={i} style={styles.instructionRow}>
              <Text style={styles.bullet}>·</Text>
              <Text style={styles.instructionText}>{instruction}</Text>
            </View>
          ))}
        </View>

        {/* CTA */}
        <View style={[styles.buttonContainer, { paddingBottom: Math.max(insets.bottom + 8, 24) }]}>
          <TouchableOpacity
            style={styles.button}
            onPress={onClose}
            activeOpacity={0.8}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>{ctaLabel ?? t('tutorial.letsPlay')}</Text>
          </TouchableOpacity>
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  );
}

const createStyles = (theme: ReturnType<typeof import('../../contexts/ThemeContext').useTheme>['theme']) =>
  StyleSheet.create({
    background: {
      backgroundColor: theme.colors.surface,
      borderTopLeftRadius: theme.radius.xl,
      borderTopRightRadius: theme.radius.xl,
      borderTopWidth: 1,
      borderLeftWidth: 1,
      borderRightWidth: 1,
      borderColor: theme.colors.border,
    },
    handleContainer: {
      alignItems: 'center',
      paddingTop: theme.spacing.compact,
      paddingBottom: theme.spacing.tight,
    },
    handle: {
      width: 36,
      height: 4,
      borderRadius: 2,
      backgroundColor: theme.colors.goldMuted,
      opacity: 0.6,
    },
    header: {
      alignItems: 'center',
      paddingHorizontal: theme.spacing.relaxed,
      paddingTop: theme.spacing.compact,
      paddingBottom: theme.spacing.default,
    },
    label: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.goldMuted,
      textTransform: 'uppercase',
      letterSpacing: theme.typography.letterSpacing.widest,
      marginBottom: theme.spacing.tight,
    },
    gameTitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: theme.colors.border,
      marginHorizontal: theme.spacing.relaxed,
    },
    animationContainer: {
      height: 162,
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
    },
    instructionsContainer: {
      paddingHorizontal: theme.spacing.spacious,
      paddingVertical: theme.spacing.default,
      gap: theme.spacing.compact,
    },
    instructionRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.spacing.compact,
    },
    bullet: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.goldMuted,
      lineHeight: 22,
      width: 10,
    },
    instructionText: {
      flex: 1,
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textSecondary,
      lineHeight: 22,
    },
    buttonContainer: {
      paddingHorizontal: theme.spacing.spacious,
      paddingTop: theme.spacing.compact,
    },
    button: {
      backgroundColor: theme.colors.goldPrimary,
      borderRadius: theme.radius.medium,
      paddingVertical: 16,
      alignItems: 'center',
    },
    buttonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.semibold,
      color: theme.colors.background,
      letterSpacing: theme.typography.letterSpacing.wide,
    },
  });
