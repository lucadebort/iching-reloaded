/**
 * I Ching - Native App
 * Main entry point with navigation and database initialization
 */

import { useEffect, useState, useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, Text, TextInput } from 'react-native';

// Cap Dynamic Type scaling to prevent layout breakage on large text settings
// This still allows text to grow up to 1.3x but prevents extreme scaling
if ((Text as any).defaultProps == null) (Text as any).defaultProps = {};
(Text as any).defaultProps.maxFontSizeMultiplier = 1.3;
if ((TextInput as any).defaultProps == null) (TextInput as any).defaultProps = {};
(TextInput as any).defaultProps.maxFontSizeMultiplier = 1.3;

import * as Sentry from '@sentry/react-native';

Sentry.init({
  dsn: process.env.EXPO_PUBLIC_SENTRY_DSN ?? '',
  enabled: !__DEV__,
  tracesSampleRate: 0.1,
  environment: __DEV__ ? 'development' : 'production',
});

// Initialize i18n (must run before any component renders)
import './src/i18n';
import { useTranslation } from 'react-i18next';

import * as Updates from 'expo-updates';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import * as Linking from 'expo-linking';

// Initialize database and sounds
import { initDatabase } from './src/lib/storage';
import { initializeSounds } from './src/design/sounds';

// Import screens
import CastScreen from './src/features/cast/CastScreen';
import CastingMethodScreen from './src/features/cast/CastingMethodScreen';
import CastingScreen from './src/features/cast/CastingScreen';
import ReadingDetailScreen from './src/features/cast/ReadingDetailScreen';
import BrowseScreen from './src/features/browse/BrowseScreen';
import HexagramDetailScreen from './src/features/browse/HexagramDetailScreen';
import LearnScreen from './src/features/learning/LearnScreen';
import TrigramIntroductionScreen from './src/features/learning/TrigramIntroductionScreen';
import TrigramLessonScreen from './src/features/learning/TrigramLessonScreen';
import TrigramPracticeScreen from './src/features/learning/TrigramPracticeScreen';
import TrigramDrawingPracticeScreen from './src/features/learning/TrigramDrawingPracticeScreen';
import HexagramCombinatorScreen from './src/features/learning/HexagramCombinatorScreen';
// Gate Screens
import GateYinYangScreen from './src/features/learning/gates/GateYinYangScreen';
import GateTrigramsScreen from './src/features/learning/gates/GateTrigramsScreen';
import GateHexagramsScreen from './src/features/learning/gates/GateHexagramsScreen';
import GateChangeScreen from './src/features/learning/gates/GateChangeScreen';
import GateTraditionScreen from './src/features/learning/gates/GateTraditionScreen';
// Gate I Activities
import YinYangLessonScreen from './src/features/learning/activities/YinYangLessonScreen';
import BalanceGameScreen from './src/features/learning/activities/BalanceGameScreen';
import TheLinesScreen from './src/features/learning/activities/TheLinesScreen';
// Gate II Activities
import TrigramMatchScreen from './src/features/learning/activities/TrigramMatchScreen';
// Gate III Activities
import DailyHexagramScreen from './src/features/learning/activities/DailyHexagramScreen';
import NameThatHexagramScreen from './src/features/learning/activities/NameThatHexagramScreen';
import HexagramAnatomyScreen from './src/features/learning/activities/HexagramAnatomyScreen';
import HexagramPairsScreen from './src/features/learning/activities/HexagramPairsScreen';
import ReadingTheTextScreen from './src/features/learning/activities/ReadingTheTextScreen';
// Gate IV Activities
import TransformationGameScreen from './src/features/learning/activities/TransformationGameScreen';
import LinePositionsScreen from './src/features/learning/activities/LinePositionsScreen';
import CastingMethodLessonScreen from './src/features/learning/activities/CastingMethodLessonScreen';
import ArtOfAskingScreen from './src/features/learning/activities/ArtOfAskingScreen';
import ReadingSimulatorScreen from './src/features/learning/activities/ReadingSimulatorScreen';
// Gate V Activities
import TimelineScreen from './src/features/learning/activities/TimelineScreen';
import SagesScreen from './src/features/learning/activities/SagesScreen';
import SageReadingScreen from './src/features/learning/activities/SageReadingScreen';
import SchoolsOfThoughtScreen from './src/features/learning/activities/SchoolsOfThoughtScreen';
import AddFriendScreen from './src/features/community/AddFriendScreen';
import FriendAffinityScreen from './src/features/community/FriendAffinityScreen';
import JournalScreen from './src/features/journal/JournalScreen';
import AddReadingScreen from './src/features/journal/AddReadingScreen';
import ProfileScreen from './src/features/profile/ProfileScreen';
import { FriendsScreen } from './src/features/profile/FriendsScreen';
import HistoryScreen from './src/features/profile/HistoryScreen';
import InsightsScreen from './src/features/profile/InsightsScreen';
import SettingsScreen from './src/features/profile/SettingsScreen';
import AccountScreen from './src/features/profile/AccountScreen';
import PrivacyPolicyScreen from './src/features/profile/PrivacyPolicyScreen';
import TermsOfServiceScreen from './src/features/profile/TermsOfServiceScreen';
import AboutScreen from './src/features/profile/AboutScreen';
import SignInScreen from './src/features/auth/SignInScreen';
import UsernameSetupScreen from './src/features/profile/UsernameSetupScreen';
import PremiumScreen from './src/features/premium/PremiumScreen';
import OnboardingFlow from './src/features/onboarding/OnboardingFlow';

// Import custom tab bar
import { CustomTabBar } from './src/components/navigation/CustomTabBar';

// Import theme
import { theme } from './src/design/theme';
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import { AuthProvider } from './src/contexts/AuthContext';
import { FriendsProvider } from './src/contexts/FriendsContext';
import { PurchaseProvider } from './src/contexts/PurchaseContext';
import { AvatarProvider } from './src/contexts/AvatarContext';
import { ThemedApp } from './src/components/ThemedApp';
import { ErrorBoundary } from './src/components/ErrorBoundary';

// Import onboarding storage
import { onboardingStorage } from './src/utils/onboardingStorage';
import { logger } from './src/utils/logger';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const prefix = Linking.createURL('/');
const linking = {
  prefixes: [prefix, 'iching://', 'https://ichingoracle.app'],
  config: {
    initialRouteName: 'MainTabs',
    screens: {
      AddFriend: 'invite/:inviteUsername',
      ReadingDetail: 'reading/:readingId',
    },
  },
};

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    async function initialize() {
      // Check for OTA updates first (production only)
      if (!__DEV__) {
        try {
          const update = await Updates.checkForUpdateAsync();
          if (update.isAvailable) {
            logger.info('OTA update available, downloading...');
            await Updates.fetchUpdateAsync();
            logger.success('OTA update downloaded, reloading...');
            await Updates.reloadAsync();
            return; // App will reload with new bundle
          }
          logger.info('App is up to date');
        } catch (e) {
          // Non-fatal: continue with current version
          logger.warn('OTA update check failed:', e);
        }
      }

      // Normal initialization
      try {
        const [_, __, hasCompleted] = await Promise.all([
          initDatabase(),
          initializeSounds(),
          onboardingStorage.hasCompletedOnboarding(),
        ]);
        logger.success('Database initialized');
        logger.success('Sounds initialized');
        logger.info('Onboarding status:', hasCompleted ? 'completed' : 'pending');
        setShowOnboarding(!hasCompleted);
        setIsReady(true);
      } catch (err: any) {
        logger.fail('App initialization error:', err);
        setError(err.message);
        setIsReady(true); // Still render, but show error
      }
    }

    initialize();
  }, []);

  const handleOnboardingComplete = async () => {
    await onboardingStorage.setOnboardingCompleted();
    setShowOnboarding(false);
  };

  // Loading screen
  if (!isReady) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>I Ching</Text>
      </View>
    );
  }

  // Error screen
  if (error) {
    return (
      <View style={styles.loading}>
        <Text style={styles.errorText}>Initialization Error</Text>
        <Text style={styles.errorDetail}>{error}</Text>
      </View>
    );
  }

  // Show onboarding if user hasn't completed it
  if (showOnboarding) {
    return (
      <GestureHandlerRootView style={styles.container}>
        <SafeAreaProvider initialMetrics={initialWindowMetrics}>
          <ThemeProvider>
            <StatusBar style="light" />
            <ErrorBoundary>
              <OnboardingFlow onComplete={handleOnboardingComplete} />
            </ErrorBoundary>
          </ThemeProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <ThemeProvider>
          <AuthProvider>
            <FriendsProvider>
            <PurchaseProvider>
              <AvatarProvider>
                <BottomSheetModalProvider>
                  <ErrorBoundary>
                    <ThemedApp linking={linking}>
                      <AppNavigator />
                    </ThemedApp>
                  </ErrorBoundary>
                </BottomSheetModalProvider>
              </AvatarProvider>
            </PurchaseProvider>
            </FriendsProvider>
          </AuthProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function AppNavigator() {
  const { theme: dynamicTheme } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: dynamicTheme.colors.background },
      }}
    >
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen
        name="ReadingDetail"
        component={ReadingDetailScreen}
        options={({ route }) => ({
          presentation: 'modal',
          animation: (route.params as any)?.hexagramNumber ? 'slide_from_bottom' : 'none',
        })}
      />
      <Stack.Screen
        name="HexagramDetail"
        component={HexagramDetailScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
      <Stack.Screen
        name="History"
        component={HistoryScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="Insights"
        component={InsightsScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="Account"
        component={AccountScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="PrivacyPolicy"
        component={PrivacyPolicyScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="TermsOfService"
        component={TermsOfServiceScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="About"
        component={AboutScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="SignIn"
        component={SignInScreen}
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
      <Stack.Screen
        name="UsernameSetup"
        component={UsernameSetupScreen}
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
      <Stack.Screen
        name="AddFriend"
        component={AddFriendScreen}
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
      <Stack.Screen
        name="FriendAffinity"
        component={FriendAffinityScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="AddReading"
        component={AddReadingScreen}
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
      <Stack.Screen
        name="Premium"
        component={PremiumScreen}
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
      <Stack.Screen
        name="TrigramIntroduction"
        component={TrigramIntroductionScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="TrigramLesson"
        component={TrigramLessonScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="TrigramPractice"
        component={TrigramPracticeScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="TrigramDrawingPractice"
        component={TrigramDrawingPracticeScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="HexagramCombinator"
        component={HexagramCombinatorScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="Casting"
        component={CastingScreen}
        options={{
          presentation: 'fullScreenModal',
          animation: 'fade',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="CastingMethod"
        component={CastingMethodScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      {/* Gate Screens */}
      <Stack.Screen
        name="GateYinYang"
        component={GateYinYangScreen}
        options={{
          animation: 'slide_from_right',
          title: 'Yin & Yang',
        }}
      />
      <Stack.Screen
        name="GateTrigrams"
        component={GateTrigramsScreen}
        options={{
          animation: 'slide_from_right',
          title: 'The Trigrams',
        }}
      />
      <Stack.Screen
        name="GateHexagrams"
        component={GateHexagramsScreen}
        options={{
          animation: 'slide_from_right',
          title: 'The Hexagrams',
        }}
      />
      <Stack.Screen
        name="GateChange"
        component={GateChangeScreen}
        options={{
          animation: 'slide_from_right',
          title: 'Transformation',
        }}
      />
      <Stack.Screen
        name="GateTradition"
        component={GateTraditionScreen}
        options={{
          animation: 'slide_from_right',
          title: 'Tradition',
        }}
      />
      {/* Activity screens */}
      <Stack.Screen name="YinYangLesson" component={YinYangLessonScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="BalanceGame" component={BalanceGameScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="TheLines" component={TheLinesScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="TrigramMatch" component={TrigramMatchScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="DailyHexagram" component={DailyHexagramScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="NameThatHexagram" component={NameThatHexagramScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="HexagramAnatomy" component={HexagramAnatomyScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="HexagramPairs" component={HexagramPairsScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="ReadingTheText" component={ReadingTheTextScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="TransformationGame" component={TransformationGameScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="LinePositions" component={LinePositionsScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="CastingMethodLesson" component={CastingMethodLessonScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="ArtOfAsking" component={ArtOfAskingScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="ReadingSimulator" component={ReadingSimulatorScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="Timeline" component={TimelineScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="Sages" component={SagesScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="SageReading" component={SageReadingScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="SchoolsOfThought" component={SchoolsOfThoughtScreen} options={{ animation: 'slide_from_right' }} />
    </Stack.Navigator>
  );
}

function TabNavigator() {
  const { t } = useTranslation();
  const renderTabBar = useCallback((props: any) => <CustomTabBar {...props} />, []);

  return (
    <Tab.Navigator
      initialRouteName="Cast"
      tabBar={renderTabBar}
      screenOptions={{
        headerShown: false,
        lazy: true,
        freezeOnBlur: true, // Keep screen state frozen when inactive
        animation: 'none', // No animation on tab bar tap - swipe has its own gesture feedback
        sceneStyle: { backgroundColor: theme.colors.void },
      }}
    >
      <Tab.Screen
        name="Browse"
        component={BrowseScreen}
        options={{ title: t('navigation.iChing') }}
      />
      <Tab.Screen
        name="Cast"
        component={CastScreen}
        options={{ title: t('navigation.oracle') }}
      />
      <Tab.Screen
        name="Journal"
        component={JournalScreen}
        options={{ lazy: false, title: t('navigation.yourJourney') }}
      />
      <Tab.Screen
        name="Learn"
        component={LearnScreen}
        options={{ title: t('navigation.learn') }}
      />
      <Tab.Screen
        name="Friends"
        component={FriendsScreen}
        options={{ title: t('navigation.friends') }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.void,
  },
  loading: {
    flex: 1,
    backgroundColor: theme.colors.void,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineL,
    color: theme.colors.goldPrimary,
  },
  errorText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.error,
    marginBottom: theme.spacing.default,
  },
  errorDetail: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textTertiary,
    textAlign: 'center',
    paddingHorizontal: theme.spacing.spacious,
  },
});
