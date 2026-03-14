import React, { useRef, useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useTranslation } from 'react-i18next';
import { theme } from '../../design/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { haptics } from '../../design/haptics';
import { ELEMENT_I18N_KEY, ATTR_I18N_KEY } from '../../lib/trigram-data';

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

interface TrigramCardProps {
  trigramKey: string; // e.g., '111', '000', etc.
  name: string; // e.g., 'Qian', 'Kun'
  chinese: string; // e.g., '乾', '坤'
  element: string; // e.g., 'Heaven', 'Earth'
  attribute: string; // e.g., 'The Creative, Strong'
  isRevealed: boolean;
  onFlip: () => void;
}

function TrigramCardComponent({
  trigramKey,
  name,
  chinese,
  element,
  attribute,
  isRevealed,
  onFlip,
}: TrigramCardProps) {
  const { t } = useTranslation();
  const { theme: dynamicTheme } = useTheme();
  const flipAnimation = useRef(new Animated.Value(0)).current;
  const [isFlipping, setIsFlipping] = useState(false);

  // Reset flip animation when card changes (isRevealed becomes false)
  useEffect(() => {
    if (!isRevealed) {
      flipAnimation.setValue(0);
    }
  }, [isRevealed]);

  const handleFlip = () => {
    if (isFlipping) return;

    haptics.selection();
    setIsFlipping(true);

    Animated.timing(flipAnimation, {
      toValue: isRevealed ? 0 : 1,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      setIsFlipping(false);
      onFlip();
    });
  };

  const frontOpacity = flipAnimation.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0, 0],
  });

  const backOpacity = flipAnimation.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 1],
  });

  const frontRotate = flipAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const backRotate = flipAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '360deg'],
  });

  const symbol = TRIGRAM_SYMBOLS[trigramKey as keyof typeof TRIGRAM_SYMBOLS];
  const elementKey = ELEMENT_I18N_KEY[element];
  const attrKey = ATTR_I18N_KEY[attribute];
  const translatedElement = elementKey ? t(`data.trigrams.${elementKey}` as any) : element;
  const translatedAttribute = attrKey ? t(`data.trigrams.${attrKey}` as any) : attribute;

  const styles = createStyles(dynamicTheme);

  const accessibilityLabel = isRevealed
    ? t('trigramCard.revealedA11y', { name, chinese, element: translatedElement, attribute: translatedAttribute })
    : t('trigramCard.hiddenA11y', { symbol });
  const accessibilityHint = isRevealed
    ? t('trigramCard.revealedHint')
    : t('trigramCard.hiddenHint');

  return (
    <TouchableOpacity
      style={styles.cardContainer}
      onPress={handleFlip}
      activeOpacity={1}
      disabled={isFlipping}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isFlipping }}
    >
      {/* Front side (Question) */}
      <Animated.View
        style={[
          styles.card,
          styles.cardFront,
          {
            opacity: frontOpacity,
            transform: [{ rotateY: frontRotate }],
          },
        ]}
        pointerEvents={isRevealed ? 'none' : 'auto'}
      >
        <View style={styles.cardContent}>
          <Text style={styles.symbolLarge} maxFontSizeMultiplier={1}>{symbol}</Text>
          <Text style={styles.hintText} maxFontSizeMultiplier={1.3}>{t('trigramCard.tapToReveal')}</Text>
        </View>
      </Animated.View>

      {/* Back side (Answer) */}
      <Animated.View
        style={[
          styles.card,
          styles.cardBack,
          {
            opacity: backOpacity,
            transform: [{ rotateY: backRotate }],
          },
        ]}
        pointerEvents={isRevealed ? 'auto' : 'none'}
      >
        <View style={styles.cardContent}>
          <Text style={styles.symbolMedium} maxFontSizeMultiplier={1}>{symbol}</Text>
          <Text style={styles.elementText} maxFontSizeMultiplier={1.3}>{translatedElement}</Text>
          <Text style={styles.chineseText} maxFontSizeMultiplier={1.2} adjustsFontSizeToFit numberOfLines={1}>{chinese} · {name}</Text>
          <Text style={styles.attributeText} maxFontSizeMultiplier={1.3}>{translatedAttribute}</Text>
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
}

const TrigramCard = React.memo(TrigramCardComponent, (prevProps, nextProps) => {
  return (
    prevProps.trigramKey === nextProps.trigramKey &&
    prevProps.name === nextProps.name &&
    prevProps.chinese === nextProps.chinese &&
    prevProps.element === nextProps.element &&
    prevProps.attribute === nextProps.attribute &&
    prevProps.isRevealed === nextProps.isRevealed &&
    prevProps.onFlip === nextProps.onFlip
  );
});

export default TrigramCard;

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  cardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.relaxed,
  },
  card: {
    position: 'absolute',
    width: '100%',
    minHeight: 400,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.goldMuted,
    borderRadius: theme.radius.large,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.spacious,
    backfaceVisibility: 'hidden',
  },
  cardFront: {
    zIndex: 2,
  },
  cardBack: {
    zIndex: 1,
  },
  cardContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Front side styles
  symbolLarge: {
    fontSize: 120,
    color: theme.colors.goldPrimary,
    marginBottom: theme.spacing.spacious,
  },
  hintText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textSecondary,

  },

  // Back side styles
  symbolMedium: {
    fontSize: 80,
    color: theme.colors.goldPrimary,
    marginBottom: theme.spacing.default,
  },
  elementText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.textPrimary,
    fontWeight: theme.typography.fontWeight.semibold,
    marginBottom: theme.spacing.compact,
  },
  chineseText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineS,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.compact,
  },
  nameText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineM,
    color: theme.colors.textPrimary,
    fontWeight: theme.typography.fontWeight.semibold,
    marginBottom: theme.spacing.tight,
  },
  attributeText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textTertiary,

    textAlign: 'center',
    paddingHorizontal: theme.spacing.default,
  },
});
