/**
 * SignInScreen - Authentication screen with Apple Sign In
 */

import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView, useWindowDimensions, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../../types/navigation';
import * as AppleAuthentication from 'expo-apple-authentication';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { withOpacity } from '../../design/theme';
import { haptics } from '../../design/haptics';

export default function SignInScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'SignIn'>>();
  const context = route.params?.context;
  const { theme: dynamicTheme } = useTheme();
  const { signInWithApple, signInWithGoogle, isLoading, error } = useAuth();
  const { height } = useWindowDimensions();
  const isSmallScreen = height < 700;

  const subtitleKey = context ? `auth.subtitle_${context}` : 'auth.subtitle';

  const handleBack = () => {
    haptics.selection();
    navigation.goBack();
  };

  const handleAppleSignIn = async () => {
    haptics.medium();
    const success = await signInWithApple();
    if (success) navigation.goBack();
  };

  const handleGoogleSignIn = async () => {
    haptics.medium();
    const success = await signInWithGoogle();
    if (success) navigation.goBack();
  };

  const styles = createStyles(dynamicTheme);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="close" size={28} color={dynamicTheme.colors.goldMuted} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={styles.heroSection}>
          <Text style={styles.title}>{t('auth.title')}</Text>
          <Text style={styles.subtitle}>
            {t(subtitleKey)}
          </Text>
        </View>

        {isSmallScreen && (
          <>
            {error && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <View style={styles.authButtons}>
              {isLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator color={dynamicTheme.colors.goldPrimary} />
                  <Text style={styles.loadingText}>{t('auth.signingIn')}</Text>
                </View>
              ) : (
                <>
                  {Platform.OS === 'ios' && (
                    <AppleAuthentication.AppleAuthenticationButton
                      buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
                      buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
                      cornerRadius={12}
                      style={styles.appleButton}
                      onPress={handleAppleSignIn}
                    />
                  )}
                  {Platform.OS === 'android' && (
                    <TouchableOpacity style={styles.googleButton} onPress={handleGoogleSignIn} activeOpacity={0.8}>
                      <Ionicons name="logo-google" size={20} color="#000" />
                      <Text style={styles.googleButtonText}>{t('auth.signInWithGoogle')}</Text>
                    </TouchableOpacity>
                  )}
                </>
              )}
            </View>
          </>
        )}

        <View style={styles.benefits}>
          <View style={styles.benefitItem}>
            <Ionicons name="book-outline" size={24} color={dynamicTheme.colors.goldMuted} />
            <View style={styles.benefitText}>
              <Text style={styles.benefitTitle}>{t('auth.benefitJourneyTitle')}</Text>
              <Text style={styles.benefitDescription}>{t('auth.benefitJourneyDesc')}</Text>
            </View>
          </View>
          <View style={styles.benefitItem}>
            <Ionicons name="analytics-outline" size={24} color={dynamicTheme.colors.goldMuted} />
            <View style={styles.benefitText}>
              <Text style={styles.benefitTitle}>{t('auth.benefitStatsTitle')}</Text>
              <Text style={styles.benefitDescription}>{t('auth.benefitStatsDesc')}</Text>
            </View>
          </View>
          <View style={styles.benefitItem}>
            <Ionicons name="sparkles-outline" size={24} color={dynamicTheme.colors.goldMuted} />
            <View style={styles.benefitText}>
              <Text style={styles.benefitTitle}>{t('auth.benefitInsightsTitle')}</Text>
              <Text style={styles.benefitDescription}>{t('auth.benefitInsightsDesc')}</Text>
            </View>
          </View>
        </View>

        {!isSmallScreen && (
          <>
            {error && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <View style={styles.authButtons}>
              {isLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator color={dynamicTheme.colors.goldPrimary} />
                  <Text style={styles.loadingText}>{t('auth.signingIn')}</Text>
                </View>
              ) : (
                <>
                  {Platform.OS === 'ios' && (
                    <AppleAuthentication.AppleAuthenticationButton
                      buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
                      buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
                      cornerRadius={12}
                      style={styles.appleButton}
                      onPress={handleAppleSignIn}
                    />
                  )}
                  {Platform.OS === 'android' && (
                    <TouchableOpacity style={styles.googleButton} onPress={handleGoogleSignIn} activeOpacity={0.8}>
                      <Ionicons name="logo-google" size={20} color="#000" />
                      <Text style={styles.googleButtonText}>{t('auth.signInWithGoogle')}</Text>
                    </TouchableOpacity>
                  )}
                </>
              )}
            </View>
          </>
        )}

        <Text style={styles.privacyNote}>
          {t('auth.privacyNote')}
        </Text>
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
    justifyContent: 'flex-end',
    paddingHorizontal: theme.spacing.relaxed,
    paddingTop: theme.spacing.default,
  },
  backButton: {
    width: theme.touchTarget.min,
    height: theme.touchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.relaxed,
    justifyContent: 'center',
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: theme.spacing.spacious,
  },
  title: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineM,
    color: theme.colors.goldPrimary,
    marginBottom: theme.spacing.default,
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  subtitle: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: theme.typography.fontSize.bodyM * theme.typography.lineHeight.relaxed,
  },
  benefits: {
    marginBottom: theme.spacing.vast,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.default,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  benefitText: {
    marginLeft: theme.spacing.default,
    flex: 1,
  },
  benefitTitle: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.tight,
  },
  benefitDescription: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textSecondary,
  },
  errorContainer: {
    backgroundColor: withOpacity(theme.colors.error, theme.opacity.light),
    borderRadius: theme.radius.medium,
    padding: theme.spacing.default,
    marginBottom: theme.spacing.relaxed,
  },
  errorText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.error,
    textAlign: 'center',
  },
  authButtons: {
    marginBottom: theme.spacing.spacious,
  },
  appleButton: {
    width: '100%',
    height: 50,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: 50,
    backgroundColor: '#fff',
    borderRadius: 12,
    gap: 10,
  },
  googleButtonText: {
    fontSize: 17,
    fontWeight: '500' as const,
    color: '#000',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    gap: theme.spacing.default,
  },
  loadingText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,
  },
  privacyNote: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: theme.typography.fontSize.detailM * 1.5,
  },
});
