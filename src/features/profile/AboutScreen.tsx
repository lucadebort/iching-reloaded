import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../design/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { haptics } from '../../design/haptics';
import { useTranslation } from 'react-i18next';

export default function AboutScreen() {
  const navigation = useNavigation();
  const { theme: dynamicTheme } = useTheme();
  const { t } = useTranslation();

  const handleBack = () => {
    haptics.selection();
    navigation.goBack();
  };

  const styles = createStyles(dynamicTheme);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={24} color={dynamicTheme.colors.goldPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>{t('about.title')}</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Quote */}
        <View style={styles.quoteCard}>
          <Text style={styles.quote}>
            {t('about.quote')}
          </Text>
          <Text style={styles.attribution}>{t('about.attribution')}</Text>
        </View>

        {/* Philosophy */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIcon}>
              <Ionicons name="leaf-outline" size={20} color={dynamicTheme.colors.goldMuted} />
            </View>
            <Text style={styles.sectionTitle}>{t('about.philosophyTitle')}</Text>
          </View>
          <Text style={styles.sectionBody}>
            {t('about.philosophyBody1')}
          </Text>
          <Text style={styles.sectionBody}>
            {t('about.philosophyBody2')}
          </Text>
        </View>

        {/* Translation */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIcon}>
              <Ionicons name="book-outline" size={20} color={dynamicTheme.colors.goldMuted} />
            </View>
            <Text style={styles.sectionTitle}>{t('about.translationTitle')}</Text>
          </View>
          <Text style={styles.sectionBody}>
            {t('about.translationBody1')}
          </Text>
          <Text style={styles.sectionBody}>
            {t('about.translationBody2')}
          </Text>
        </View>

        {/* Method */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIcon}>
              <Ionicons name="dice-outline" size={20} color={dynamicTheme.colors.goldMuted} />
            </View>
            <Text style={styles.sectionTitle}>{t('about.methodTitle')}</Text>
          </View>
          <Text style={styles.sectionBody}>
            {t('about.methodBody')}
          </Text>
          <View style={styles.probabilityCard}>
            <Text style={styles.probabilityTitle}>{t('about.lineProbabilities')}</Text>
            <View style={styles.probabilityRow}>
              <Text style={styles.probabilityLabel}>{t('about.oldYang')}</Text>
              <Text style={styles.probabilityValue}>12.5%</Text>
            </View>
            <View style={styles.probabilityRow}>
              <Text style={styles.probabilityLabel}>{t('about.youngYang')}</Text>
              <Text style={styles.probabilityValue}>37.5%</Text>
            </View>
            <View style={styles.probabilityRow}>
              <Text style={styles.probabilityLabel}>{t('about.youngYin')}</Text>
              <Text style={styles.probabilityValue}>37.5%</Text>
            </View>
            <View style={styles.probabilityRow}>
              <Text style={styles.probabilityLabel}>{t('about.oldYin')}</Text>
              <Text style={styles.probabilityValue}>12.5%</Text>
            </View>
          </View>
        </View>

        {/* Temple, Not App */}
        <View style={styles.templeCard}>
          <Text style={styles.templeTitle}>{t('about.templeTitle')}</Text>
          <Text style={styles.templeBody}>
            {t('about.templeBody')}
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>{t('about.footerText')}</Text>
          <Text style={styles.version}>{t('about.version')}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (dynamicTheme: typeof theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: dynamicTheme.colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.default,
      paddingVertical: theme.spacing.compact,
    },
    backButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineM,
      color: dynamicTheme.colors.goldPrimary,
      letterSpacing: theme.typography.letterSpacing.wide,
    },
    scrollView: {
      flex: 1,
    },
    content: {
      padding: theme.spacing.default,
      paddingBottom: theme.spacing.vast,
    },
    quoteCard: {
      backgroundColor: dynamicTheme.colors.surface,
      borderRadius: theme.radius.medium,
      padding: theme.spacing.relaxed,
      marginBottom: theme.spacing.spacious,
      borderLeftWidth: 3,
      borderLeftColor: dynamicTheme.colors.goldPrimary,
    },
    quote: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      color: dynamicTheme.colors.textPrimary,

      lineHeight: theme.typography.fontSize.bodyL * 1.5,
      marginBottom: theme.spacing.compact,
    },
    attribution: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: dynamicTheme.colors.goldMuted,
    },
    section: {
      marginBottom: theme.spacing.spacious,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: theme.spacing.default,
    },
    sectionIcon: {
      width: 36,
      height: 36,
      borderRadius: theme.radius.subtle,
      backgroundColor: dynamicTheme.colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: theme.spacing.compact,
    },
    sectionTitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
      color: dynamicTheme.colors.goldPrimary,
    },
    sectionBody: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: dynamicTheme.colors.textSecondary,
      lineHeight: theme.typography.fontSize.bodyM * 1.6,
      marginBottom: theme.spacing.default,
    },
    probabilityCard: {
      backgroundColor: dynamicTheme.colors.surface,
      borderRadius: theme.radius.medium,
      padding: theme.spacing.default,
      borderWidth: 1,
      borderColor: dynamicTheme.colors.border,
    },
    probabilityTitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: dynamicTheme.colors.textTertiary,
      textTransform: 'uppercase',
      letterSpacing: theme.typography.letterSpacing.wider,
      marginBottom: theme.spacing.compact,
    },
    probabilityRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: theme.spacing.tight,
    },
    probabilityLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: dynamicTheme.colors.textSecondary,
    },
    probabilityValue: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: dynamicTheme.colors.goldMuted,
      fontWeight: theme.typography.fontWeight.medium,
    },
    templeCard: {
      backgroundColor: dynamicTheme.colors.surface,
      borderRadius: theme.radius.medium,
      padding: theme.spacing.relaxed,
      marginBottom: theme.spacing.spacious,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: dynamicTheme.colors.border,
    },
    templeTitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
      color: dynamicTheme.colors.goldPrimary,
      marginBottom: theme.spacing.compact,
    },
    templeBody: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: dynamicTheme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: theme.typography.fontSize.bodyS * 1.6,
    },
    footer: {
      alignItems: 'center',
      paddingTop: theme.spacing.relaxed,
      borderTopWidth: 1,
      borderTopColor: dynamicTheme.colors.border,
    },
    footerText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: dynamicTheme.colors.textTertiary,
      marginBottom: theme.spacing.tight,
    },
    version: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: dynamicTheme.colors.textTertiary,
    },
  });
