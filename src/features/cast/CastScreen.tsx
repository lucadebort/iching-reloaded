/**
 * CastScreen - The Oracle consultation screen
 *
 * Simple. Mysterious. A void that glows.
 */

import React, { useState, useRef, useMemo, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, Animated, Easing } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../types/navigation';
import { useTheme } from '../../contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { haptics } from '../../design/haptics';
import { ScreenHeader } from '../../components/navigation/ScreenHeader';
import { SwipeableTabView } from '../../components/navigation/SwipeableTabView';
import { Button } from '../../components/ui/Button';
import { CastingFlow, type CastingResult } from '../../components/casting/CastingFlow';
import { getHexagramFullData } from '../../lib/hexagram-loader';
import { saveReading } from '../../lib/storage';
import { updateWidgetData } from '../../lib/widget-data';
import { ProfileService } from '../../services/ProfileService';
import { logger } from '../../utils/logger';
import { ScreenContainer } from '../../components/ui/ScreenContainer';
import { SolarCorona } from '../../components/oracle/SolarCorona';
import { InfoBottomSheet } from '../../components/ui/InfoBottomSheet';
import { CoinsIllustration } from '../../components/ui/illustrations/CoinsIllustration';
import { IllustrationContainer, InfoParagraph, InfoSubheading } from '../../components/ui/InfoContent';

export default function CastScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<RootStackNavigationProp>();
  const { theme: dynamicTheme } = useTheme();
  const [animationPhase, setAnimationPhase] = useState<'idle' | 'contracting' | 'expanding' | 'showing'>('idle');
  const [infoSheetOpen, setInfoSheetOpen] = useState(false);
  const voidScale = useRef(new Animated.Value(1)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const styles = useMemo(() => createStyles(dynamicTheme), [dynamicTheme]);

  // Reset animation state when screen loses focus (e.g. tab switch mid-casting)
  useEffect(() => {
    const unsubscribe = navigation.addListener('blur', () => {
      if (animationPhase !== 'idle') {
        setAnimationPhase('idle');
        voidScale.setValue(1);
        overlayOpacity.setValue(0);
        contentOpacity.setValue(0);
      }
    });
    return unsubscribe;
  }, [navigation, animationPhase]);

  const handleCast = () => {
    haptics.medium();
    setAnimationPhase('contracting');

    // Phase 1: Contract the void (400ms)
    Animated.timing(voidScale, {
      toValue: 0.01,
      duration: 400,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      // Phase 2: Expand black overlay (500ms)
      setAnimationPhase('expanding');
      Animated.timing(overlayOpacity, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start(() => {
        // Phase 3: Show content with fade in (300ms)
        setAnimationPhase('showing');
        Animated.timing(contentOpacity, {
          toValue: 1,
          duration: 300,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }).start();
      });
    });
  };

  const handleMethodInfo = () => {
    haptics.selection();
    setInfoSheetOpen(true);
  };

  const handleCastingComplete = async (result: CastingResult) => {
    const hexagram = await getHexagramFullData(result.hexagramNumber);

    if (!hexagram) {
      logger.error('Failed to load hexagram data');
      haptics.error();
      setAnimationPhase('idle');
      voidScale.setValue(1);
      overlayOpacity.setValue(0);
      contentOpacity.setValue(0);
      return;
    }

    const readingId = Date.now().toString();

    const reading = {
      id: readingId,
      timestamp: Date.now(),
      hexagramNumber: result.hexagramNumber,
      hexagramName: hexagram.name,
      hexagramChinese: hexagram.chinese,
      lines: result.lines,
      changingLines: result.changingLines,
      futureHexagram: result.futureHexagram,
      method: 'coin' as const,
      judgment: hexagram.judgment,
      question: result.question,
    };

    await saveReading(reading);
    await updateWidgetData(reading);

    // Update profile last hexagram (non-blocking)
    ProfileService.updateLastHexagram(
      result.hexagramNumber,
      hexagram.name,
      hexagram.chinese,
      hexagram.symbol
    ).catch(err => logger.error('Profile hexagram update failed:', err));

    // Fade out and navigate
    Animated.parallel([
      Animated.timing(contentOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setAnimationPhase('idle');
      voidScale.setValue(1);
      navigation.navigate('ReadingDetail', {
        readingId,
        hexagramNumber: result.hexagramNumber,
        changingLines: result.changingLines,
        futureHexagram: result.futureHexagram,
        lines: result.lines,
        question: result.question,
      });
    });
  };

  const handleCastingCancel = () => {
    // Reverse: fade out content, fade out overlay, restore void
    Animated.sequence([
      Animated.timing(contentOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setAnimationPhase('idle');
      voidScale.setValue(1);
    });
  };

  const isCasting = animationPhase !== 'idle';
  const showOverlay = animationPhase === 'expanding' || animationPhase === 'showing';
  const showContent = animationPhase === 'showing';

  return (
    <>
      {/* Normal screen - hide tab bar as soon as animation starts */}
      {!isCasting ? (
        <SwipeableTabView currentTab="Cast">
          <ScreenContainer style={styles.container} edges={['top']}>
            <View style={styles.content}>
              <ScreenHeader
                title={t('navigation.oracle')}
                subtitle={t('oracle.subtitle')}
                onInfoPress={handleMethodInfo}
                infoAccessibilityLabel={t('oracle.castingMethodInfo')}
              />

              {/* Intro */}
              <Text style={styles.introText}>{t('oracle.intro')}</Text>

              {/* The void */}
              <View style={styles.voidSpace}>
                <SolarCorona />
              </View>

              {/* Bottom section */}
              <View style={styles.bottomSection}>
                <Text style={styles.quote}>
                  {t('oracle.mainQuote')}
                </Text>

                <Button
                  variant="primary"
                  title={t('oracle.consultBtn')}
                  onPress={handleCast}
                  adjustsFontSizeToFit
                  accessibilityLabel={t('oracle.consultBtn')}
                />
              </View>
            </View>
          </ScreenContainer>
        </SwipeableTabView>
      ) : !showOverlay ? (
        // Contracting phase - no tab bar, just the void shrinking
        <ScreenContainer style={styles.container} edges={['top']}>
          <View style={styles.content}>
            <ScreenHeader
              title={t('navigation.oracle')}
              subtitle={t('oracle.subtitle')}
              onInfoPress={handleMethodInfo}
              infoAccessibilityLabel={t('oracle.castingMethodInfo')}
            />

            <View style={styles.voidSpace}>
              <Animated.View
                style={{
                  transform: [{ scale: voidScale }],
                }}
              >
                <SolarCorona />
              </Animated.View>
            </View>

            <View style={styles.bottomSection}>
              <Text style={styles.quote}>
                {t('oracle.mainQuote')}
              </Text>
              <View style={styles.castButtonPlaceholder}>
                <Text style={styles.castButtonPlaceholderText} numberOfLines={1} adjustsFontSizeToFit>{t('oracle.consultBtn')}</Text>
              </View>
            </View>
          </View>
        </ScreenContainer>
      ) : null}

      {/* Full-screen casting Modal - covers everything including tab bar */}
      <Modal
        visible={showOverlay}
        animationType="none"
        presentationStyle="fullScreen"
        statusBarTranslucent
      >
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: '#000',
              opacity: overlayOpacity,
            },
          ]}
        >
          {showContent && (
            <Animated.View
              style={[
                StyleSheet.absoluteFill,
                { opacity: contentOpacity },
              ]}
            >
              <CastingFlow
                onComplete={handleCastingComplete}
                onCancel={handleCastingCancel}
              />
            </Animated.View>
          )}
        </Animated.View>
      </Modal>

      <InfoBottomSheet
        isOpen={infoSheetOpen}
        onClose={() => setInfoSheetOpen(false)}
        title={t('infoSheet.oracle.title')}
      >
        <IllustrationContainer>
          <CoinsIllustration size={120} />
        </IllustrationContainer>

        <InfoSubheading>{t('infoSheet.oracle.intentionTitle')}</InfoSubheading>
        <InfoParagraph>{t('infoSheet.oracle.howItWorks')}</InfoParagraph>

        <InfoSubheading>{t('infoSheet.oracle.coinsTitle')}</InfoSubheading>
        <InfoParagraph>{t('infoSheet.oracle.coins')}</InfoParagraph>

        <InfoSubheading>{t('infoSheet.oracle.oracleTitle')}</InfoSubheading>
        <InfoParagraph>{t('infoSheet.oracle.aiOracle')}</InfoParagraph>
      </InfoBottomSheet>
    </>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
  },
  introText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyS,

    color: theme.colors.textSecondary,
    lineHeight: 22,
    paddingHorizontal: theme.spacing.relaxed,
    marginBottom: theme.spacing.compact,
    opacity: 0.7,
  },
  voidSpace: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomSection: {
    paddingHorizontal: theme.spacing.relaxed,
    paddingBottom: theme.spacing.relaxed,
    alignItems: 'center',
    gap: theme.spacing.relaxed,
  },
  quote: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,

    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  // Non-interactive button placeholder for contracting animation phase
  castButtonPlaceholder: {
    backgroundColor: theme.colors.goldPrimary,
    paddingHorizontal: theme.spacing.vast,
    paddingVertical: theme.spacing.relaxed,
    borderRadius: theme.radius.medium,
    ...theme.shadow.md,
    width: '100%',
    alignItems: 'center',
  },
  castButtonPlaceholderText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyL,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.background,
    letterSpacing: theme.typography.letterSpacing.wide,
  },
});
