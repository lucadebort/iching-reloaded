/**
 * PrivacyPolicyScreen - Legal document
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { haptics } from '../../design/haptics';

export default function PrivacyPolicyScreen() {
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
        <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel={t('privacy.back')}>
          <Ionicons name="chevron-back" size={24} color={dynamicTheme.colors.goldPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>{t('privacy.title')}</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.lastUpdated}>{t('privacy.lastUpdated')}</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('privacy.s1Title')}</Text>
          <Text style={styles.paragraph}>{t('privacy.s1Text')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('privacy.s2Title')}</Text>
          <Text style={styles.paragraph}>{t('privacy.s2Text')}</Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>{'•'} {t('privacy.s2b1')}</Text>
            <Text style={styles.bulletPoint}>{'•'} {t('privacy.s2b2')}</Text>
            <Text style={styles.bulletPoint}>{'•'} {t('privacy.s2b3')}</Text>
            <Text style={styles.bulletPoint}>{'•'} {t('privacy.s2b4')}</Text>
            <Text style={styles.bulletPoint}>{'•'} {t('privacy.s2b5')}</Text>
            <Text style={styles.bulletPoint}>{'•'} {t('privacy.s2b6')}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('privacy.s3Title')}</Text>
          <Text style={styles.paragraph}>{t('privacy.s3Text')}</Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>{'•'} {t('privacy.s3b1')}</Text>
            <Text style={styles.bulletPoint}>{'•'} {t('privacy.s3b2')}</Text>
            <Text style={styles.bulletPoint}>{'•'} {t('privacy.s3b3')}</Text>
            <Text style={styles.bulletPoint}>{'•'} {t('privacy.s3b4')}</Text>
          </View>
          <Text style={styles.paragraph}>{t('privacy.s3Footer')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('privacy.s4Title')}</Text>
          <Text style={styles.paragraph}>{t('privacy.s4p1')}</Text>
          <Text style={styles.paragraph}>{t('privacy.s4p2')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('privacy.s5Title')}</Text>
          <Text style={styles.paragraph}>{t('privacy.s5Text')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('privacy.s6Title')}</Text>
          <Text style={styles.paragraph}>{t('privacy.s6Text')}</Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>{'•'} {t('privacy.s6b1')}</Text>
            <Text style={styles.bulletPoint}>{'•'} {t('privacy.s6b2')}</Text>
            <Text style={styles.bulletPoint}>{'•'} {t('privacy.s6b3')}</Text>
            <Text style={styles.bulletPoint}>{'•'} {t('privacy.s6b4')}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('privacy.s7Title')}</Text>
          <Text style={styles.paragraph}>{t('privacy.s7Text')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('privacy.s8Title')}</Text>
          <Text style={styles.paragraph}>{t('privacy.s8Text')}</Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>{'•'} {t('privacy.s8b1')}</Text>
            <Text style={styles.bulletPoint}>{'•'} {t('privacy.s8b2')}</Text>
            <Text style={styles.bulletPoint}>{'•'} {t('privacy.s8b3')}</Text>
            <Text style={styles.bulletPoint}>{'•'} {t('privacy.s8b4')}</Text>
            <Text style={styles.bulletPoint}>{'•'} {t('privacy.s8b5')}</Text>
          </View>
          <Text style={styles.paragraph}>{t('privacy.s8Footer')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('privacy.s9Title')}</Text>
          <Text style={styles.paragraph}>{t('privacy.s9Text')}</Text>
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
