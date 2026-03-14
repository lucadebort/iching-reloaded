import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../types/navigation';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { theme, withOpacity } from '../../design/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { haptics } from '../../design/haptics';
import { HexagramVisual } from '../../components/hexagram/HexagramVisual';
import { trigrams, hexagramComposition } from '../../lib/hexagram-lookup';
import { getHexagramSummary } from '../../lib/hexagram-loader';

// Ordered trigrams for display
const trigramOrder = ['heaven', 'earth', 'thunder', 'water', 'mountain', 'wind', 'fire', 'lake'];

// Get hexagram number from upper and lower trigram keys
function getHexagramFromTrigrams(upper: string, lower: string): number | null {
  for (const [numStr, composition] of Object.entries(hexagramComposition)) {
    if (composition.upper === upper && composition.lower === lower) {
      return parseInt(numStr, 10);
    }
  }
  return null;
}

interface TrigramSelectorProps {
  label: string;
  selectedIndex: number;
  onSelect: (index: number) => void;
  itemSize: number;
  itemSpacing: number;
}

function TrigramSelector({ label, selectedIndex, onSelect, itemSize, itemSpacing }: TrigramSelectorProps) {
  const { theme: dynamicTheme } = useTheme();
  const { t } = useTranslation();
  const { width: screenWidth } = useWindowDimensions();
  const scrollViewRef = useRef<ScrollView>(null);
  const lastHapticIndex = useRef(selectedIndex);
  const [isSnapped, setIsSnapped] = useState(true);

  const snapInterval = itemSize + itemSpacing;
  const sideInset = (screenWidth - itemSize) / 2;
  const fadeWidth = sideInset * 0.5;

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = event.nativeEvent.contentOffset.x;
      const index = Math.round(offsetX / snapInterval);
      const clampedIndex = Math.max(0, Math.min(index, trigramOrder.length - 1));
      
      // Check if scroll is "snapped" to a trigram (within threshold)
      const perfectOffset = clampedIndex * snapInterval;
      const distance = Math.abs(offsetX - perfectOffset);
      const threshold = snapInterval * 0.15; // 15% threshold
      setIsSnapped(distance < threshold);

      if (clampedIndex !== lastHapticIndex.current) {
        lastHapticIndex.current = clampedIndex;
        haptics.selection();
      }
    },
    [snapInterval]
  );

  const handleMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = event.nativeEvent.contentOffset.x;
      const index = Math.round(offsetX / snapInterval);
      const clampedIndex = Math.max(0, Math.min(index, trigramOrder.length - 1));
      onSelect(clampedIndex);
      setIsSnapped(true);
    },
    [onSelect, snapInterval]
  );

  const handleItemPress = useCallback(
    (index: number) => {
      haptics.selection();
      scrollViewRef.current?.scrollTo({ x: index * snapInterval, animated: true });
      onSelect(index);
      setIsSnapped(true);
    },
    [onSelect, snapInterval]
  );

  // Bigger symbol size
  const symbolSize = Math.round(itemSize * 0.45);

  return (
    <View style={styles.selectorContainer}>
      <Text style={[styles.selectorLabel, { color: dynamicTheme.colors.goldMuted }]}>{label}</Text>
      <View style={styles.selectorScrollWrapper}>
        {/* Fixed centered selection lens */}
        <View style={styles.selectionLensContainer} pointerEvents="none">
          <View style={[styles.selectionLens, { 
            width: itemSize + 8, 
            height: itemSize + 8,
            borderColor: isSnapped ? '#886a00' : dynamicTheme.colors.border,
          }]} />
        </View>
        
        <ScrollView
          ref={scrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={snapInterval}
          decelerationRate="fast"
          contentContainerStyle={{ paddingHorizontal: sideInset }}
          onScroll={handleScroll}
          onMomentumScrollEnd={handleMomentumScrollEnd}
          scrollEventThrottle={16}
        >
          {trigramOrder.map((key, index) => {
            const trigram = trigrams[key];
            const isSelected = index === selectedIndex;
            return (
              <TouchableOpacity
                key={key}
                style={[
                  styles.trigramItem,
                  {
                    width: itemSize,
                    height: itemSize,
                    marginRight: index < trigramOrder.length - 1 ? itemSpacing : 0,
                  },
                ]}
                onPress={() => handleItemPress(index)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.trigramSymbol,
                    {
                      fontSize: symbolSize,
                      color: isSelected ? dynamicTheme.colors.goldPrimary : dynamicTheme.colors.textTertiary,
                    },
                  ]}
                >
                  {trigram.symbol}
                </Text>
                <Text
                  style={[
                    styles.trigramName,
                    { color: isSelected ? dynamicTheme.colors.textPrimary : dynamicTheme.colors.textTertiary },
                    isSelected && styles.trigramNameSelected,
                  ]}
                >
                  {t(`learning.trigram${key[0].toUpperCase()}${key.slice(1)}`)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        {/* Left fade */}
        <LinearGradient
          colors={[dynamicTheme.colors.background, withOpacity(dynamicTheme.colors.background, 0)]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.fadeGradient, styles.fadeLeft, { width: fadeWidth }]}
          pointerEvents="none"
        />
        {/* Right fade */}
        <LinearGradient
          colors={[withOpacity(dynamicTheme.colors.background, 0), dynamicTheme.colors.background]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.fadeGradient, styles.fadeRight, { width: fadeWidth }]}
          pointerEvents="none"
        />
      </View>
    </View>
  );
}

export default function HexagramCombinatorScreen() {
  const { theme: dynamicTheme } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<RootStackNavigationProp>();
  const { height: screenHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [upperIndex, setUpperIndex] = useState(0);
  const [lowerIndex, setLowerIndex] = useState(0);

  // Calculate hexagram from current selections
  const resultHexagram = useMemo(() => {
    const upperKey = trigramOrder[upperIndex];
    const lowerKey = trigramOrder[lowerIndex];
    return getHexagramFromTrigrams(upperKey, lowerKey);
  }, [upperIndex, lowerIndex]);

  // Calculate responsive dimensions
  const responsiveLayout = useMemo(() => {
    const availableHeight = screenHeight - insets.top - insets.bottom;
    const isSmallScreen = availableHeight < 700;
    const isTinyScreen = availableHeight < 600;
    const headerHeight = isTinyScreen ? 44 : 52;

    // Item sizing based on screen - bigger!
    const itemSize = isSmallScreen ? 80 : 88;
    const itemSpacing = isSmallScreen ? 12 : 16;

    return {
      isSmallScreen,
      isTinyScreen,
      headerHeight,
      itemSize,
      itemSpacing,
    };
  }, [screenHeight, insets.top, insets.bottom]);

  const handleBack = () => {
    haptics.selection();
    navigation.goBack();
  };

  const handleViewHexagram = () => {
    if (resultHexagram) {
      haptics.selection();
      navigation.navigate('HexagramDetail', { hexagramNumber: resultHexagram });
    }
  };

  const upperTrigram = trigrams[trigramOrder[upperIndex]];
  const lowerTrigram = trigrams[trigramOrder[lowerIndex]];
  const hexagram = resultHexagram ? getHexagramSummary(resultHexagram) : null;

  const titleSize = responsiveLayout.isTinyScreen
    ? theme.typography.fontSize.bodyL
    : theme.typography.fontSize.headlineS;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: dynamicTheme.colors.background }]} edges={['top']}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            height: responsiveLayout.headerHeight,
            borderBottomColor: dynamicTheme.colors.border,
          },
        ]}
      >
        <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={24} color={dynamicTheme.colors.goldPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.title, { fontSize: titleSize, color: dynamicTheme.colors.goldPrimary }]}>
            {t('learning.combinatorScreenTitle')}
          </Text>
        </View>
        <View style={styles.backButton} />
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Result Area (top) */}
        {resultHexagram && hexagram && (
          <TouchableOpacity
            style={styles.resultArea}
            onPress={handleViewHexagram}
            activeOpacity={0.9}
          >
            <Text style={[styles.resultComposition, { color: dynamicTheme.colors.textSecondary }]}>
              {t('learning.combinatorComposition', { upper: t(`learning.trigram${trigramOrder[upperIndex][0].toUpperCase()}${trigramOrder[upperIndex].slice(1)}`), lower: t(`learning.trigram${trigramOrder[lowerIndex][0].toUpperCase()}${trigramOrder[lowerIndex].slice(1)}`) })}
            </Text>

            <Text style={[styles.hexagramNumber, { color: dynamicTheme.colors.textTertiary }]}>
              {resultHexagram}
            </Text>

            <View style={styles.hexagramVisualContainer}>
              <HexagramVisual
                hexagramNumber={resultHexagram}
                size="large"
              />
            </View>
            <Text
              style={[
                styles.hexagramName,
                { color: dynamicTheme.colors.goldPrimary },
              ]}
            >
              {hexagram.name}
            </Text>
            <Text style={[styles.hexagramChinese, { color: dynamicTheme.colors.textSecondary }]}>
              {hexagram.chinese} · {hexagram.pinyin}
            </Text>

            <View style={styles.learnMoreContainer}>
              <Text style={[styles.learnMoreText, { color: dynamicTheme.colors.goldMuted }]}>
                {t('learning.combinatorTapToLearn')}
              </Text>
              <Ionicons name="chevron-forward" size={16} color={dynamicTheme.colors.goldMuted} />
            </View>
          </TouchableOpacity>
        )}

        {/* Selectors (bottom) */}
        <View style={styles.selectorsContainer}>
          {/* Upper Trigram Selector */}
          <View style={styles.selectorRow}>
            <TrigramSelector
              label={t('learning.combinatorUpperTrigram')}
              selectedIndex={upperIndex}
              onSelect={setUpperIndex}
              itemSize={responsiveLayout.itemSize}
              itemSpacing={responsiveLayout.itemSpacing}
            />
          </View>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={[styles.dividerLine, { backgroundColor: dynamicTheme.colors.border }]} />
            <Text style={[styles.dividerText, { color: dynamicTheme.colors.textTertiary }]}>{t('learning.combinatorOver')}</Text>
            <View style={[styles.dividerLine, { backgroundColor: dynamicTheme.colors.border }]} />
          </View>

          {/* Lower Trigram Selector */}
          <View style={styles.selectorRow}>
            <TrigramSelector
              label={t('learning.combinatorLowerTrigram')}
              selectedIndex={lowerIndex}
              onSelect={setLowerIndex}
              itemSize={responsiveLayout.itemSize}
              itemSpacing={responsiveLayout.itemSpacing}
            />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.compact,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontFamily: theme.typography.fontFamily.serif,
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  content: {
    flex: 1,
    paddingBottom: theme.spacing.spacious,
  },
  selectorsContainer: {
    paddingBottom: theme.spacing.default,
  },
  selectorRow: {
    height: 120,
  },
  selectorContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  selectorLabel: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wider,
    textAlign: 'center',
    marginBottom: theme.spacing.compact,
  },
  selectorScrollWrapper: {
    position: 'relative',
  },
  selectionLensContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  selectionLens: {
    borderWidth: 2,
    borderRadius: 8,
  },
  fadeGradient: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
  fadeLeft: {
    left: 0,
  },
  fadeRight: {
    right: 0,
  },
  trigramItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  trigramSymbol: {
    marginBottom: 4,
  },
  trigramName: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
  },
  trigramNameSelected: {
    fontWeight: theme.typography.fontWeight.medium,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.vast,
    paddingVertical: 2,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyS,

    paddingHorizontal: theme.spacing.default,
  },
  resultArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.relaxed,
  },
  resultComposition: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyS,

    textAlign: 'center',
    marginBottom: theme.spacing.default,
  },
  hexagramVisualContainer: {
    marginBottom: theme.spacing.default,
  },
  hexagramNumber: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    textAlign: 'center',
    marginBottom: theme.spacing.compact,
  },
  hexagramName: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineM,
    textAlign: 'center',
    marginBottom: 2,
  },
  hexagramChinese: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyL,
    textAlign: 'center',
    marginBottom: theme.spacing.default,
  },
  learnMoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.tight,
    marginTop: theme.spacing.compact,
  },
  learnMoreText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
  },
});
