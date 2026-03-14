import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '../../design/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { haptics } from '../../design/haptics';
import { useTranslation } from 'react-i18next';

export type ReviewQuality = 'again' | 'hard' | 'good' | 'easy';

interface QualityButtonsProps {
  onQualitySelect: (quality: ReviewQuality) => void;
}

const getQualityOptions = (colors: typeof theme.colors, t: (key: string) => string) => [
  {
    quality: 'again' as ReviewQuality,
    label: t('qualityButtons.notAtAll'),
    color: colors.qualityAgain,
    description: t('qualityButtons.didNotRemember'),
  },
  {
    quality: 'hard' as ReviewQuality,
    label: t('qualityButtons.slightly'),
    color: colors.qualityHard,
    description: t('qualityButtons.barelyRemembered'),
  },
  {
    quality: 'good' as ReviewQuality,
    label: t('qualityButtons.mostly'),
    color: colors.qualityGood,
    description: t('qualityButtons.remembered'),
  },
  {
    quality: 'easy' as ReviewQuality,
    label: t('qualityButtons.completely'),
    color: colors.qualityEasy,
    description: t('qualityButtons.knewItInstantly'),
  },
];

export default function QualityButtons({ onQualitySelect }: QualityButtonsProps) {
  const { theme: dynamicTheme } = useTheme();
  const { t } = useTranslation();
  const handlePress = (quality: ReviewQuality) => {
    // Different haptics for different qualities
    if (quality === 'again') {
      haptics.warning();
    } else {
      haptics.selection();
    }

    onQualitySelect(quality);
  };

  const styles = createStyles(dynamicTheme);

  return (
    <View style={styles.container}>
      <Text style={styles.promptText}>{t('qualityButtons.prompt')}</Text>

      <View style={styles.buttonsRow}>
        {getQualityOptions(dynamicTheme.colors, t).map((option) => (
          <TouchableOpacity
            key={option.quality}
            style={[
              styles.button,
              { borderColor: option.color },
            ]}
            onPress={() => handlePress(option.quality)}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={`${option.label} - ${option.description}`}
            accessibilityHint={`Next review in ${option.hint}`}
          >
            <Text
              style={[
                styles.buttonLabel,
                { color: option.color },
              ]}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  container: {
    paddingHorizontal: theme.spacing.relaxed,
    paddingVertical: theme.spacing.default,
  },
  promptText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.default,

  },
  buttonsRow: {
    flexDirection: 'row',
    gap: theme.spacing.compact,
  },
  button: {
    flex: 1,
    height: 60,
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderRadius: theme.radius.medium,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: theme.spacing.compact,
  },
  buttonLabel: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    fontWeight: theme.typography.fontWeight.semibold,
    marginBottom: theme.spacing.tight,
  },
  buttonHint: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textSecondary,
  },
});
