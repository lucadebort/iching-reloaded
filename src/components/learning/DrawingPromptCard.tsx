import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../../design/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { useTranslation } from 'react-i18next';

interface DrawingPromptCardProps {
  trigramName: string;
  chineseName: string;
  hint?: string;
}

export default function DrawingPromptCard({ trigramName, chineseName, hint }: DrawingPromptCardProps) {
  const { theme: dynamicTheme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(dynamicTheme);

  return (
    <View style={styles.container}>
      <Text style={styles.promptHeader}>{t('drawingPrompt.drawThisTrigram')}</Text>

      <Text style={styles.trigramName} maxFontSizeMultiplier={1.2} adjustsFontSizeToFit numberOfLines={1}>{trigramName}</Text>

      <Text style={styles.chineseName} maxFontSizeMultiplier={1.2}>{chineseName}</Text>

      {hint && (
        <Text style={styles.hint}>({hint})</Text>
      )}
    </View>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  container: {
    marginHorizontal: theme.spacing.relaxed,
    marginBottom: theme.spacing.compact,
    alignItems: 'center',
  },
  promptHeader: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wide,
    marginBottom: theme.spacing.tight,
  },
  trigramName: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineS,
    color: theme.colors.goldPrimary,
    marginBottom: 2,
  },
  chineseName: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.textSecondary,
    marginBottom: 2,
  },
  hint: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.textTertiary,

  },
});
