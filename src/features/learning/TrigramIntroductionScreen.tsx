import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions, GestureResponderEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useRef, useCallback, useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../types/navigation';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../../contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { haptics } from '../../design/haptics';
import { trigramData, ELEMENT_I18N_KEY } from '../../lib/trigram-data';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = 50;

// Unicode trigram symbols
const TRIGRAM_SYMBOLS = {
  '111': '☰', // Heaven (Qian)
  '000': '☷', // Earth (Kun)
  '010': '☵', // Water (Kan)
  '101': '☲', // Fire (Li)
  '100': '☳', // Thunder (Zhen)
  '011': '☴', // Wind (Xun)
  '001': '☶', // Mountain (Gen)
  '110': '☱', // Lake (Dui)
};

// Define card types
type HeroCard = {
  type: 'hero';
  title: string;
  body: string;
  subtitle: string;
};

type PairCard = {
  type: 'pair';
  first: keyof typeof TRIGRAM_SYMBOLS;
  second: keyof typeof TRIGRAM_SYMBOLS;
  title: string;
  description: string;
};

type HexagramCard = {
  type: 'hexagram';
  trigram: keyof typeof TRIGRAM_SYMBOLS;
  number: number;
  name: string;
  description: string;
};

type CtaCard = {
  type: 'cta';
  title: string;
  body: string;
};

type IntroCard = HeroCard | PairCard | HexagramCard | CtaCard;

// Card structure — content filled via i18n in component
const CARD_DEFS = [
  { type: 'hero' as const },
  { type: 'pair' as const, first: '111', second: '000', key: 'HeavenEarth' },
  { type: 'pair' as const, first: '101', second: '010', key: 'FireWater' },
  { type: 'pair' as const, first: '100', second: '011', key: 'ThunderWind' },
  { type: 'pair' as const, first: '001', second: '110', key: 'MountainLake' },
  { type: 'hexagram' as const, trigram: '111', number: 1, nameKey: 'hexCreativeName', descKey: 'hexCreativeDesc' },
  { type: 'hexagram' as const, trigram: '000', number: 2, nameKey: 'hexReceptiveName', descKey: 'hexReceptiveDesc' },
  { type: 'cta' as const },
];

export default function TrigramIntroductionScreen() {
  const { theme: dynamicTheme } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<RootStackNavigationProp>();
  const [currentIndex, setCurrentIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const translateX = useRef(new Animated.Value(0)).current;

  // Build localized cards
  const INTRO_CARDS: IntroCard[] = useMemo(() => CARD_DEFS.map((def) => {
    if (def.type === 'hero') return { type: 'hero', title: t('trigramIntro.heroTitle'), body: t('trigramIntro.heroBody'), subtitle: t('trigramIntro.heroSubtitle') };
    if (def.type === 'pair') return { type: 'pair', first: def.first, second: def.second, title: t(`trigramIntro.pair${def.key}`), description: t(`trigramIntro.pair${def.key}Desc`) };
    if (def.type === 'hexagram') return { type: 'hexagram', trigram: def.trigram, number: def.number, name: t(`trigramIntro.${def.nameKey}`), description: t(`trigramIntro.${def.descKey}`) };
    return { type: 'cta', title: t('trigramIntro.ctaTitle'), body: t('trigramIntro.ctaBody') };
  }), [t]);

  const goToNext = useCallback(() => {
    if (currentIndex < INTRO_CARDS.length - 1) {
      haptics.selection();

      // Fade out, change card, fade in
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();

      setTimeout(() => setCurrentIndex(currentIndex + 1), 150);
    }
  }, [currentIndex, fadeAnim]);

  const goToPrevious = useCallback(() => {
    if (currentIndex > 0) {
      haptics.selection();

      // Fade out, change card, fade in
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();

      setTimeout(() => setCurrentIndex(currentIndex - 1), 150);
    }
  }, [currentIndex, fadeAnim]);

  // Touch tracking for swipe gestures using React Native's responder system
  const touchStartX = useRef(0);
  const touchStartTime = useRef(0);

  const handleTouchStart = useCallback((event: GestureResponderEvent) => {
    touchStartX.current = event.nativeEvent.pageX;
    touchStartTime.current = Date.now();
  }, []);

  const handleTouchMove = useCallback((event: GestureResponderEvent) => {
    const currentX = event.nativeEvent.pageX;
    const diff = currentX - touchStartX.current;
    translateX.setValue(diff);
  }, [translateX]);

  const handleTouchEnd = useCallback((event: GestureResponderEvent) => {
    const endX = event.nativeEvent.pageX;
    const swipeDistance = endX - touchStartX.current;
    const swipeTime = Date.now() - touchStartTime.current;
    const swipeVelocity = Math.abs(swipeDistance) / swipeTime * 1000; // px per second

    // Reset translateX
    Animated.spring(translateX, {
      toValue: 0,
      useNativeDriver: true,
      tension: 50,
      friction: 7,
    }).start();

    // Determine swipe direction
    if (swipeDistance > SWIPE_THRESHOLD || (swipeDistance > 20 && swipeVelocity > 500)) {
      // Swipe right - go to previous
      goToPrevious();
    } else if (swipeDistance < -SWIPE_THRESHOLD || (swipeDistance < -20 && swipeVelocity > 500)) {
      // Swipe left - go to next
      goToNext();
    }
  }, [translateX, goToNext, goToPrevious]);

  const handleBeginPractice = async () => {
    haptics.selection();
    await AsyncStorage.setItem('trigram_introduction_seen', 'true');
    await AsyncStorage.removeItem('@iching:trigram_last_session');
    navigation.navigate('TrigramPractice');
  };

  const handleSkip = () => {
    haptics.selection();
    navigation.goBack();
  };

  const renderCard = (card: IntroCard) => {
    if (card.type === 'hero') {
      return (
        <View style={styles.cardContent}>
          <Text style={styles.heroTitle}>{card.title}</Text>
          <Text style={styles.heroBody}>{card.body}</Text>
          <Text style={styles.heroSubtitle}>{card.subtitle}</Text>
        </View>
      );
    }

    if (card.type === 'pair') {
      const first = trigramData[card.first];
      const second = trigramData[card.second];

      return (
        <View style={styles.cardContent}>
          <Text style={styles.pairTitle}>{card.title}</Text>

          <View style={styles.pairSymbols}>
            <View style={styles.pairTrigram}>
              <Text style={styles.pairSymbol}>
                {TRIGRAM_SYMBOLS[card.first]}
              </Text>
              <Text style={styles.pairName}>{ELEMENT_I18N_KEY[first.element] ? t(`data.trigrams.${ELEMENT_I18N_KEY[first.element]}` as any) : first.element}</Text>
              <Text style={styles.pairChinese}>{first.chinese} · {first.name}</Text>
            </View>

            <View style={styles.pairDividerLine} />

            <View style={styles.pairTrigram}>
              <Text style={styles.pairSymbol}>
                {TRIGRAM_SYMBOLS[card.second]}
              </Text>
              <Text style={styles.pairName}>{ELEMENT_I18N_KEY[second.element] ? t(`data.trigrams.${ELEMENT_I18N_KEY[second.element]}` as any) : second.element}</Text>
              <Text style={styles.pairChinese}>{second.chinese} · {second.name}</Text>
            </View>
          </View>

          <Text style={styles.pairDescription}>{card.description}</Text>
        </View>
      );
    }

    if (card.type === 'hexagram') {
      const trigram = trigramData[card.trigram];
      const symbol = TRIGRAM_SYMBOLS[card.trigram];

      return (
        <View style={styles.cardContent}>
          <Text style={styles.hexagramTitle}>{t('trigramIntro.hexagramFormation')}</Text>

          <View style={styles.hexagramStack}>
            <Text style={styles.hexagramSymbol}>{symbol}</Text>
            <Text style={styles.hexagramSymbol}>{symbol}</Text>
          </View>

          <Text style={styles.hexagramNumber}>{t('trigramIntro.hexagramN', { number: card.number })}</Text>
          <Text style={styles.hexagramName}>"{card.name}"</Text>
          <Text style={styles.hexagramChinese}>{trigram.chinese} · {trigram.name}</Text>
          <Text style={styles.hexagramDescription}>{card.description}</Text>
        </View>
      );
    }

    if (card.type === 'cta') {
      return (
        <View style={styles.cardContent}>
          <Text style={styles.ctaTitle}>{card.title}</Text>
          <Text style={styles.ctaBody}>{card.body}</Text>

          <TouchableOpacity
            style={styles.beginButton}
            onPress={handleBeginPractice}
            activeOpacity={0.8}
          >
            <Text style={styles.beginButtonText}>{t('trigramIntro.beginPractice')}</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return null;
  };

  const styles = createStyles(dynamicTheme);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header with back */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleSkip} style={styles.backButton}>
          <Text style={styles.backArrow}>{'\u2190'}</Text>
        </TouchableOpacity>
      </View>

      {/* Card */}
      <View
        style={styles.cardWrapper}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={handleTouchStart}
        onResponderMove={handleTouchMove}
        onResponderRelease={handleTouchEnd}
        onResponderTerminate={handleTouchEnd}
      >
        <Animated.View
          style={[
            styles.card,
            {
              opacity: fadeAnim,
              transform: [
                {
                  translateX: translateX.interpolate({
                    inputRange: [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
                    outputRange: [-100, 0, 100],
                    extrapolate: 'clamp',
                  }),
                },
              ],
            },
          ]}
        >
          {renderCard(INTRO_CARDS[currentIndex])}
        </Animated.View>
      </View>

      {/* Progress indicator — bottom */}
      <View style={styles.progressContainer}>
        {INTRO_CARDS.map((_, index) => (
          <View
            key={index}
            style={[
              styles.progressDot,
              index === currentIndex && styles.progressDotActive,
            ]}
          />
        ))}
      </View>

    </SafeAreaView>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingHorizontal: theme.spacing.relaxed,
    paddingTop: theme.spacing.compact,
    alignItems: 'flex-start',
  },
  backButton: {
    paddingVertical: theme.spacing.compact,
  },
  backArrow: {
    fontSize: 24,
    color: theme.colors.goldPrimary,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: theme.spacing.compact,
    paddingVertical: theme.spacing.relaxed,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.border,
  },
  progressDotActive: {
    backgroundColor: theme.colors.goldPrimary,
    width: 24,
  },
  cardWrapper: {
    flex: 1,
  },
  card: {
    flex: 1,
    marginHorizontal: theme.spacing.relaxed,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.large,
    padding: theme.spacing.spacious,
    justifyContent: 'center',
  },
  cardContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Hero card
  heroTitle: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineL,
    color: theme.colors.goldPrimary,
    textAlign: 'center',
    marginBottom: theme.spacing.relaxed,
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  heroBody: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: theme.typography.fontSize.bodyL * theme.typography.lineHeight.relaxed,

    marginBottom: theme.spacing.spacious,
  },
  heroSubtitle: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },

  // Pair card
  pairTitle: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineM,
    color: theme.colors.goldPrimary,
    textAlign: 'center',
    marginBottom: theme.spacing.spacious,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  pairSymbols: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: theme.spacing.spacious,
  },
  pairTrigram: {
    alignItems: 'center',
  },
  pairSymbol: {
    fontSize: 72,
    color: theme.colors.goldPrimary,
    marginBottom: theme.spacing.compact,
  },
  pairName: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.tight,
  },
  pairChinese: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineM,
    color: theme.colors.textSecondary,
  },
  pairDividerLine: {
    width: 1,
    height: 80,
    backgroundColor: theme.colors.goldMuted,
    opacity: 0.4,
  },
  pairDescription: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: theme.typography.fontSize.bodyL * theme.typography.lineHeight.relaxed,

    paddingHorizontal: theme.spacing.default,
  },

  // Hexagram card
  hexagramTitle: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.goldMuted,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wider,
    marginBottom: theme.spacing.relaxed,
  },
  hexagramStack: {
    alignItems: 'center',
    marginBottom: theme.spacing.relaxed,
  },
  hexagramSymbol: {
    fontSize: 80,
    color: theme.colors.goldPrimary,
    lineHeight: 80,
  },
  hexagramNumber: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.goldMuted,
    textTransform: 'uppercase',
    marginBottom: theme.spacing.tight,
  },
  hexagramName: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineM,
    color: theme.colors.textPrimary,
    fontWeight: theme.typography.fontWeight.semibold,
    marginBottom: theme.spacing.compact,
  },
  hexagramChinese: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineM,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.relaxed,
  },
  hexagramDescription: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,
    textAlign: 'center',

    paddingHorizontal: theme.spacing.default,
  },

  // CTA card
  ctaTitle: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineL,
    color: theme.colors.goldPrimary,
    textAlign: 'center',
    marginBottom: theme.spacing.default,
  },
  ctaBody: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: theme.typography.fontSize.bodyL * theme.typography.lineHeight.relaxed,

    marginBottom: theme.spacing.vast,
  },
  beginButton: {
    width: '100%',
    height: 56,
    backgroundColor: theme.colors.goldPrimary,
    borderRadius: theme.radius.medium,
    justifyContent: 'center',
    alignItems: 'center',
  },
  beginButtonText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.background,
    fontWeight: theme.typography.fontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wide,
  },

});
