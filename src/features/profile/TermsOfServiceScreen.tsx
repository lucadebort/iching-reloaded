/**
 * TermsOfServiceScreen - Legal document
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { haptics } from '../../design/haptics';

export default function TermsOfServiceScreen() {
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
        <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel={t('tos.back')}>
          <Ionicons name="chevron-back" size={24} color={dynamicTheme.colors.goldPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>{t('tos.title')}</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.lastUpdated}>{t('tos.lastUpdated')}</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('tos.s1Title')}</Text>
          <Text style={styles.paragraph}>{t('tos.s1Text')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('tos.s2Title')}</Text>
          <Text style={styles.paragraph}>{t('tos.s2p1')}</Text>
          <Text style={styles.paragraph}>{t('tos.s2p2')}</Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>{'•'} {t('tos.s2b1')}</Text>
            <Text style={styles.bulletPoint}>{'•'} {t('tos.s2b2')}</Text>
            <Text style={styles.bulletPoint}>{'•'} {t('tos.s2b3')}</Text>
            <Text style={styles.bulletPoint}>{'•'} {t('tos.s2b4')}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('tos.s3Title')}</Text>
          <Text style={styles.paragraph}>{t('tos.s3p1')}</Text>
          <Text style={styles.paragraph}>{t('tos.s3p2')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('tos.s4Title')}</Text>
          <Text style={styles.paragraph}>{t('tos.s4Text')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('tos.s5Title')}</Text>
          <Text style={styles.paragraph}>{t('tos.s5Text')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('tos.s6Title')}</Text>
          <Text style={styles.paragraph}>{t('tos.s6Text')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('tos.s7Title')}</Text>
          <Text style={styles.paragraph}>{t('tos.s7Text')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('tos.s8Title')}</Text>
          <Text style={styles.paragraph}>{t('tos.s8Text')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('tos.s9Title')}</Text>
          <Text style={styles.paragraph}>{t('tos.s9Text')}</Text>
        </View>

        <View style={styles.footer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: ReturnType<typeof import('../../design/theme').createTheme>) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.default,
      paddingVertical: theme.spacing.compact,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    backButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      color: theme.colors.goldPrimary,
      fontWeight: theme.typography.fontWeight.medium,
    },
    scrollView: {
      flex: 1,
    },
    content: {
      padding: theme.spacing.relaxed,
      paddingBottom: theme.spacing.vast,
    },
    lastUpdated: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      marginBottom: theme.spacing.relaxed,

    },
    section: {
      marginBottom: theme.spacing.relaxed,
    },
    sectionTitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      color: theme.colors.textPrimary,
      marginBottom: theme.spacing.default,
      fontWeight: theme.typography.fontWeight.bold,
    },
    paragraph: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textSecondary,
      lineHeight: 24,
      marginBottom: theme.spacing.default,
    },
    bulletList: {
      marginLeft: theme.spacing.default,
      marginBottom: theme.spacing.default,
    },
    bulletPoint: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textSecondary,
      lineHeight: 24,
      marginBottom: 4,
    },
    footer: {
      height: theme.spacing.vast,
    },
  });
