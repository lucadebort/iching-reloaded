/**
 * CastingMethodScreen - Explains the three-coin method and yarrow stalks alternative
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { withOpacity } from '../../design/theme';
import { useTranslation } from 'react-i18next';
import { haptics } from '../../design/haptics';

export default function CastingMethodScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { theme } = useTheme();

  const handleBack = () => {
    haptics.selection();
    navigation.goBack();
  };

  const styles = createStyles(theme);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="chevron-back" size={28} color={theme.colors.goldMuted} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('oracle.castingMethodTitle')}</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Current Method */}
        <View style={styles.currentMethodCard}>
          <View style={styles.activeIndicator}>
            <Ionicons name="checkmark-circle" size={20} color={theme.colors.goldPrimary} />
            <Text style={styles.activeText}>{t('oracle.activeMethod')}</Text>
          </View>

          <Text style={styles.methodTitle}>{t('oracle.threeCoinTitle')}</Text>
          <Text style={styles.methodChinese}>三錢法</Text>

          <Text style={styles.description}>
            {t('oracle.threeCoinDesc')}
          </Text>

          {/* Coin result table */}
          <View style={styles.coinTable}>
            {[
              { sum: '6', label: t('castingMethod.oldYin'), symbol: '▄▄ ▄▄ ×', desc: t('castingMethod.oldYinDesc') },
              { sum: '7', label: t('castingMethod.youngYang'), symbol: '█████', desc: t('castingMethod.youngYangDesc') },
              { sum: '8', label: t('castingMethod.youngYin'), symbol: '▄▄ ▄▄', desc: t('castingMethod.youngYinDesc') },
              { sum: '9', label: t('castingMethod.oldYang'), symbol: '█████ ×', desc: t('castingMethod.oldYangDesc') },
            ].map((row) => (
              <View key={row.sum} style={styles.coinTableRow}>
                <Text style={styles.coinTableSum}>{row.sum}</Text>
                <View style={styles.coinTableInfo}>
                  <Text style={styles.coinTableLabel}>{row.label}</Text>
                  <Text style={styles.coinTableDesc}>{row.desc}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.characteristics}>
            <View style={styles.characteristicRow}>
              <Text style={styles.characteristicLabel}>{t('oracle.characteristicOrigin')}</Text>
              <Text style={styles.characteristicValue}>{t('oracle.threeCoinOrigin')}</Text>
            </View>
            <View style={styles.characteristicRow}>
              <Text style={styles.characteristicLabel}>{t('oracle.characteristicProbability')}</Text>
              <Text style={styles.characteristicValue}>{t('oracle.threeCoinProbability')}</Text>
            </View>
            <View style={styles.characteristicRow}>
              <Text style={styles.characteristicLabel}>{t('oracle.characteristicNature')}</Text>
              <Text style={styles.characteristicValue}>{t('oracle.threeCoinNature')}</Text>
            </View>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>{t('oracle.alternative')}</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Alternative Method */}
        <View style={styles.alternativeMethodCard}>
          <View style={styles.premiumBadge}>
            <Ionicons name="sparkles" size={14} color={theme.colors.goldPrimary} />
            <Text style={styles.premiumText}>{t('oracle.premium')}</Text>
          </View>

          <Text style={styles.methodTitle}>{t('oracle.yarrowTitle')}</Text>
          <Text style={styles.methodChinese}>蓍草法</Text>

          <Text style={styles.description}>
            {t('oracle.yarrowDesc')}
          </Text>

          <View style={styles.characteristics}>
            <View style={styles.characteristicRow}>
              <Text style={styles.characteristicLabel}>{t('oracle.characteristicOrigin')}</Text>
              <Text style={styles.characteristicValue}>{t('oracle.yarrowOrigin')}</Text>
            </View>
            <View style={styles.characteristicRow}>
              <Text style={styles.characteristicLabel}>{t('oracle.characteristicProbability')}</Text>
              <Text style={styles.characteristicValue}>{t('oracle.yarrowProbability')}</Text>
            </View>
            <View style={styles.characteristicRow}>
              <Text style={styles.characteristicLabel}>{t('oracle.characteristicNature')}</Text>
              <Text style={styles.characteristicValue}>{t('oracle.yarrowNature')}</Text>
            </View>
          </View>

          <Text style={styles.note}>
            {t('oracle.yarrowNote')}
          </Text>
        </View>

        {/* Historical Note */}
        <View style={styles.historyCard}>
          <Text style={styles.historyTitle}>{t('oracle.methodNoteTitle')}</Text>
          <Text style={styles.historyText}>
            {t('oracle.methodNoteText')}
          </Text>
          <Text style={[styles.historyText, { marginTop: 12 }]}>
            {t('oracle.methodNoteItalic')}
          </Text>
        </View>
      </ScrollView>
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
  backButton: {
    width: theme.touchTarget.min,
    height: theme.touchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.textPrimary,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: theme.spacing.relaxed,
    paddingBottom: theme.spacing.vast,
  },
  currentMethodCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.goldMuted,
    borderRadius: theme.radius.medium,
    padding: theme.spacing.relaxed,
  },
  activeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.tight,
    marginBottom: theme.spacing.default,
  },
  activeText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.goldPrimary,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  methodTitle: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineM,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.tight,
  },
  methodChinese: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.goldMuted,
    marginBottom: theme.spacing.default,
  },
  description: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textSecondary,
    lineHeight: theme.typography.fontSize.bodyM * theme.typography.lineHeight.relaxed,
    marginBottom: theme.spacing.relaxed,
  },
  coinTable: {
    gap: theme.spacing.compact,
    marginBottom: theme.spacing.relaxed,
  },
  coinTableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: withOpacity(theme.colors.goldPrimary, theme.opacity.faint),
    borderRadius: theme.radius.medium,
    padding: theme.spacing.compact,
    gap: theme.spacing.default,
  },
  coinTableSum: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.headlineS,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.goldPrimary,
    width: 36,
    textAlign: 'center',
  },
  coinTableInfo: {
    flex: 1,
  },
  coinTableLabel: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textPrimary,
  },
  coinTableDesc: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.textTertiary,
    marginTop: 2,
  },
  characteristics: {
    gap: theme.spacing.compact,
  },
  characteristicRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.tight,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  characteristicLabel: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textTertiary,
  },
  characteristicValue: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textPrimary,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: theme.spacing.spacious,
    gap: theme.spacing.default,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.border,
  },
  dividerText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  alternativeMethodCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    padding: theme.spacing.relaxed,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.tight,
    marginBottom: theme.spacing.default,
    alignSelf: 'flex-start',
    backgroundColor: withOpacity(theme.colors.goldPrimary, theme.opacity.subtle),
    paddingHorizontal: theme.spacing.compact,
    paddingVertical: theme.spacing.tight,
    borderRadius: theme.radius.subtle,
  },
  premiumText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.goldPrimary,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wide,
    fontWeight: theme.typography.fontWeight.medium,
  },
  note: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyS,

    color: theme.colors.textTertiary,
    marginTop: theme.spacing.default,
    lineHeight: theme.typography.fontSize.bodyS * theme.typography.lineHeight.relaxed,
  },
  historyCard: {
    marginTop: theme.spacing.spacious,
    padding: theme.spacing.relaxed,
    borderLeftWidth: 2,
    borderLeftColor: theme.colors.goldMuted,
  },
  historyTitle: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.goldMuted,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wide,
    marginBottom: theme.spacing.compact,
  },
  historyText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textSecondary,
    lineHeight: theme.typography.fontSize.bodyM * theme.typography.lineHeight.relaxed,
  },
});
