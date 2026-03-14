import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { withOpacity } from '../../design/theme';
import { haptics } from '../../design/haptics';
import { HexagramVisual } from '../hexagram/HexagramVisual';

interface HexagramGridPreviewProps {
  onSignIn: () => void;
}

export function HexagramGridPreview({ onSignIn }: HexagramGridPreviewProps) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);

  // Generate a dummy grid pattern (8x8 = 64 hexagrams)
  // We'll make some of them "active" to show what it looks like
  const gridItems = Array.from({ length: 64 }, (_, i) => {
    // Randomly active for visual appeal (deterministic based on index)
    const isActive = (i * 7 + 3) % 3 === 0; 
    return { id: i + 1, isActive };
  });

  return (
    <View style={styles.container}>
      <View style={styles.gridContainer}>
        {gridItems.map((item) => (
          <View
            key={item.id}
            style={[
              styles.gridItem,
              item.isActive && styles.gridItemActive
            ]}
          >
            <HexagramVisual 
              hexagramNumber={item.id} 
              size="tiny" 
              color={item.isActive ? theme.colors.goldPrimary : theme.colors.textTertiary}
            />
          </View>
        ))}
      </View>

      {/* Overlay Gradient & CTA */}
      <LinearGradient
        colors={[
          withOpacity(theme.colors.surface, theme.opacity.none), // Transparent
          withOpacity(theme.colors.surface, theme.opacity.intense), // 90% opacity
          theme.colors.surface,        // 100% opacity
        ]}
        locations={[0, 0.4, 1]}
        style={styles.overlay}
      >
        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <Ionicons name="analytics" size={32} color={theme.colors.goldPrimary} />
          </View>
          <Text style={styles.title}>{t('hexagramGrid.unlockYourJourney')}</Text>
          <Text style={styles.description}>
            {t('hexagramGrid.description')}
          </Text>

          <View style={styles.perksList}>
            <PerkItem icon="time-outline" text={t('hexagramGrid.perkHistory')} theme={theme} />
            <PerkItem icon="grid-outline" text={t('hexagramGrid.perkPatterns')} theme={theme} />
            <PerkItem icon="sync-outline" text={t('hexagramGrid.perkSync')} theme={theme} />
          </View>

          <TouchableOpacity
            style={styles.button}
            onPress={() => {
              haptics.selection();
              onSignIn();
            }}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={t('accessibility.signInOrCreate')}
          >
            <Text style={styles.buttonText} numberOfLines={1} adjustsFontSizeToFit>{t('hexagramGrid.signInButton')}</Text>
            <Ionicons name="arrow-forward" size={20} color={theme.colors.background} />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
}

function PerkItem({ icon, text, theme }: { icon: any, text: string, theme: ReturnType<typeof import('../../design/theme').createTheme> }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
      <Ionicons name={icon} size={16} color={theme.colors.goldMuted} style={{ marginRight: 8 }} />
      <Text style={{ 
        fontFamily: theme.typography.fontFamily.sans, 
        fontSize: theme.typography.fontSize.detailM,
        color: theme.colors.textSecondary 
      }}>
        {text}
      </Text>
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof import('../../design/theme').createTheme>) =>
  StyleSheet.create({
    container: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.medium,
      borderWidth: 1,
      borderColor: theme.colors.border,
      overflow: 'hidden',
      position: 'relative',
      minHeight: 400,
      marginBottom: theme.spacing.relaxed,
    },
    gridContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      padding: theme.spacing.default,
      gap: 4,
      opacity: 0.5, // Fade out the background grid
      justifyContent: 'center', // Center the grid
    },
    gridItem: {
      width: 32, // Fixed width for square cells
      height: 32, // Fixed height for square cells
      backgroundColor: theme.colors.background,
      borderRadius: 4,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 2, // Padding for the hexagram inside
    },
    gridItemActive: {
      backgroundColor: withOpacity(theme.colors.goldPrimary, theme.opacity.medium), // Low opacity gold
      borderColor: theme.colors.goldPrimary,
    },
    overlay: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      top: 0, // Cover full height but gradient starts transparent
      justifyContent: 'flex-end',
      padding: theme.spacing.relaxed,
    },
    content: {
      alignItems: 'center',
      paddingTop: theme.spacing.spacious,
    },
    iconContainer: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: theme.colors.background,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: theme.spacing.default,
      borderWidth: 1,
      borderColor: theme.colors.border,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
    },
    title: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
      color: theme.colors.textPrimary,
      marginBottom: theme.spacing.compact,
      textAlign: 'center',
    },
    description: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      marginBottom: theme.spacing.relaxed,
      lineHeight: 22,
    },
    perksList: {
      alignSelf: 'stretch',
      marginBottom: theme.spacing.relaxed,
      paddingHorizontal: theme.spacing.default,
    },
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.goldPrimary,
      paddingVertical: theme.spacing.default,
      paddingHorizontal: theme.spacing.relaxed,
      borderRadius: theme.radius.round,
      width: '100%',
    },
    buttonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      fontWeight: theme.typography.fontWeight.bold,
      color: theme.colors.background,
      marginRight: theme.spacing.compact,
    },
  });
