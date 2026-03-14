/**
 * Navigation Types
 * Type-safe navigation for React Navigation
 */

import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

// Root Stack Navigator Params
export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  ReadingDetail: {
    readingId: string;
    hexagramNumber?: number;
    changingLines?: number[];
    futureHexagram?: number | null;
    lines?: number[];
    initialNotes?: string;
    timestamp?: number;
    question?: string;
  };
  Casting: undefined;
  Premium: undefined;
  HexagramDetail: {
    hexagramNumber: number;
  };
  Profile: undefined;
  History: undefined;
  Insights: undefined;
  Settings: undefined;
  About: undefined;
  TrigramIntroduction: undefined;
  TrigramLesson: undefined;
  TrigramPractice: undefined;
  TrigramDrawingPractice: undefined;
  HexagramCombinator: undefined;
  CastingMethod: undefined;
  SignIn: { context?: 'viewAll' | 'addReading' | 'oracle' } | undefined;
  UsernameSetup: undefined;
  AddFriend: { inviteUsername?: string } | undefined;
  FriendAffinity: {
    friendId: string;
    friendUsername: string | null;
    friendDisplayName: string | null;
    friendHexagramNumber: number | null;
    friendHexagramName: string | null;
    friendHexagramChinese: string | null;
    friendHexagramSymbol: string | null;
  };
  // Gate Screens
  GateYinYang: undefined;
  GateTrigrams: undefined;
  GateHexagrams: undefined;
  GateChange: undefined;
  GateTradition: undefined;
  // Gate I Activities
  YinYangLesson: undefined;
  BalanceGame: undefined;
  TheLines: undefined;
  // Gate II Activities (TrigramPractice, TrigramDrawingPractice, HexagramCombinator already exist)
  TrigramMatch: undefined;
  // Gate III Activities
  DailyHexagram: undefined;
  NameThatHexagram: undefined;
  HexagramAnatomy: { hexagramNumber?: number };
  HexagramPairs: undefined;
  ReadingTheText: undefined;
  // Gate IV Activities
  TransformationGame: undefined;
  LinePositions: undefined;
  CastingMethodLesson: undefined;
  ArtOfAsking: undefined;
  ReadingSimulator: undefined;
  // Gate V Activities
  Timeline: undefined;
  Sages: undefined;
  SchoolsOfThought: undefined;
  SageReading: { sageId: string };
  // Journal
  AddReading: undefined;
  // Profile
  Account: undefined;
  PrivacyPolicy: undefined;
  TermsOfService: undefined;
};

// Main Tab Navigator Params
export type MainTabParamList = {
  Cast: undefined;
  Browse: undefined;
  Learn: undefined;
  Journal: undefined;
};

// Navigation Props Types
export type RootStackNavigationProp = NativeStackNavigationProp<RootStackParamList>;
export type MainTabNavigationProp = BottomTabNavigationProp<MainTabParamList>;

// Helper type for screens that use navigation
export type NavigationProp<T extends keyof RootStackParamList> = NativeStackNavigationProp<RootStackParamList, T>;
export type TabNavigationProp<T extends keyof MainTabParamList> = BottomTabNavigationProp<MainTabParamList, T>;

