/**
 * FriendAffinityScreen — I Ching trigram-based affinity between user and friend
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import type { RootStackParamList, RootStackNavigationProp } from '../../types/navigation';
import { withOpacity } from '../../design/theme';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { ProfileService, type Profile } from '../../services/ProfileService';
import { getReadings } from '../../lib/storage';
import { HexagramVisual } from '../../components/hexagram/HexagramVisual';
import { getHexagramSummary } from '../../lib/hexagram-loader';
import {
  getHexagramTrigrams, hexagramComposition, trigrams,
  type TrigramInfo,
} from '../../lib/hexagram-lookup';
import { ELEMENT_I18N_KEY } from '../../lib/trigram-data';
import { SafeAreaView } from 'react-native-safe-area-context';

// ═══════════════════════════════════════════════════════════════════
// Reverse lookup: trigram pair → hexagram number
// ═══════════════════════════════════════════════════════════════════
const trigramPairToHexagram = new Map<string, number>();
Object.entries(hexagramComposition).forEach(([num, { upper, lower }]) => {
  trigramPairToHexagram.set(`${upper}:${lower}`, Number(num));
});

function findHexagramByTrigrams(upper: string, lower: string): number | null {
  return trigramPairToHexagram.get(`${upper}:${lower}`) ?? null;
}

// ═══════════════════════════════════════════════════════════════════
// Affinity computation
// ═══════════════════════════════════════════════════════════════════
interface AffinityResult {
  convergenceHex: number | null;
  userTrigrams: { upper: TrigramInfo; lower: TrigramInfo };
  friendTrigrams: { upper: TrigramInfo; lower: TrigramInfo };
  sharedElements: string[];
  resonance: 'high' | 'medium' | 'low';
}

function computeAffinity(
  userHexNum: number,
  friendHexNum: number,
): AffinityResult | null {
  const userTri = getHexagramTrigrams(userHexNum);
  const friendTri = getHexagramTrigrams(friendHexNum);
  if (!userTri || !friendTri) return null;

  // Convergence: user's lower (inner) + friend's upper (outer)
  const userComp = hexagramComposition[userHexNum];
  const friendComp = hexagramComposition[friendHexNum];
  const convergenceHex = findHexagramByTrigrams(friendComp.upper, userComp.lower);

  // Shared elements across all 4 trigrams
  const userElements = new Set([userTri.upper.element, userTri.lower.element]);
  const friendElements = new Set([friendTri.upper.element, friendTri.lower.element]);
  const sharedElements = [...userElements].filter(e => friendElements.has(e));

  const resonance: 'high' | 'medium' | 'low' =
    sharedElements.length >= 2 ? 'high' :
    sharedElements.length === 1 ? 'medium' : 'low';

  return {
    convergenceHex,
    userTrigrams: userTri,
    friendTrigrams: friendTri,
    sharedElements,
    resonance,
  };
}

const resonanceKeys = {
  high: { title: 'profile.resonanceHighTitle', description: 'profile.resonanceHighDesc' },
  medium: { title: 'profile.resonanceMediumTitle', description: 'profile.resonanceMediumDesc' },
  low: { title: 'profile.resonanceLowTitle', description: 'profile.resonanceLowDesc' },
} as const;

// ═══════════════════════════════════════════════════════════════════
// Screen
// ═══════════════════════════════════════════════════════════════════
export default function FriendAffinityScreen() {
  const navigation = useNavigation<RootStackNavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'FriendAffinity'>>();
  const { theme: dynamicTheme } = useTheme();
  const { user } = useAuth();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(dynamicTheme), [dynamicTheme]);

  const {
    friendDisplayName,
    friendUsername,
    friendHexagramNumber,
    friendHexagramName,
    friendHexagramChinese,
    friendHexagramSymbol,
  } = route.params;

  const [userHexNum, setUserHexNum] = useState<number | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        // Local readings are always up-to-date — use them as source of truth
        const readings = await getReadings(1);
        if (readings.length > 0) {
          setUserHexNum(readings[0].hexagramNumber);
          return;
        }
        // Fallback to Supabase profile if no local readings
        if (user?.supabaseId) {
          const profile = await ProfileService.getMyProfile(user.supabaseId);
          setUserHexNum(profile?.last_hexagram_number ?? null);
        }
      } finally {
        setIsLoadingProfile(false);
      }
    };
    load();
  }, [user?.supabaseId]);
  const friendHexNum = friendHexagramNumber;

  const affinity = useMemo(() => {
    if (userHexNum == null || friendHexNum == null) return null;
    return computeAffinity(userHexNum, friendHexNum);
  }, [userHexNum, friendHexNum]);

  const friendName = friendDisplayName || friendUsername || '?';

  if (isLoadingProfile) {
    return (
      <SafeAreaView style={styles.loadingContainer} edges={['top']}>
        <ActivityIndicator color={dynamicTheme.colors.goldPrimary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('profile.affinityTitle')}</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hexagram pair: You vs Friend */}
        <View style={styles.pairRow}>
          <PersonCard
            label={t('profile.affinityYou')}
            hexagramNumber={userHexNum}
            styles={styles}
            theme={dynamicTheme}
          />
          <PersonCard
            label={friendName}
            hexagramNumber={friendHexNum}
            styles={styles}
            theme={dynamicTheme}
          />
        </View>

        {/* Empty states */}
        {userHexNum == null && friendHexNum == null && (
          <View style={styles.emptyStateContainer}>
            <Text style={styles.emptyStateText}>
              {t('profile.affinityBothEmpty')}
            </Text>
          </View>
        )}

        {userHexNum == null && friendHexNum != null && (
          <View style={styles.emptyStateContainer}>
            <Text style={styles.emptyStateText}>
              {t('profile.affinityYourEmpty')}
            </Text>
            <TouchableOpacity
              style={styles.ctaButton}
              onPress={() => {
                navigation.navigate('Casting');
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.ctaButtonText}>{t('profile.affinityConsultOracle')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {userHexNum != null && friendHexNum == null && (
          <View style={styles.emptyStateContainer}>
            <Text style={styles.emptyStateText}>
              {t('profile.affinityFriendEmpty', { name: friendName })}
            </Text>
          </View>
        )}

        {/* Full affinity view */}
        {affinity && (
          <>
            {/* Convergence hexagram */}
            {affinity.convergenceHex != null && (
              <>
                <View style={styles.divider}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>{t('profile.affinityPathsConverge')}</Text>
                  <View style={styles.dividerLine} />
                </View>

                <View style={styles.convergenceCard}>
                  <HexagramVisual hexagramNumber={affinity.convergenceHex} size="medium" />
                  <View style={styles.convergenceInfo}>
                    <Text style={styles.convergenceName}>
                      {affinity.convergenceHex}. {getHexagramSummary(affinity.convergenceHex)?.name}
                    </Text>
                    <Text style={styles.convergenceChinese}>
                      {getHexagramSummary(affinity.convergenceHex)?.chinese}
                    </Text>
                    <Text style={styles.convergenceHint}>
                      {t('profile.affinityInnerMeetsOuter')}
                    </Text>
                  </View>
                </View>
              </>
            )}

            {/* Elemental resonance */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>{t('profile.affinityElementalResonance')}</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.elementsSection}>
              <TrigramRow
                label={t('profile.affinityYou')}
                upper={affinity.userTrigrams.upper}
                lower={affinity.userTrigrams.lower}
                styles={styles}
                theme={dynamicTheme}
              />
              <TrigramRow
                label={friendName}
                upper={affinity.friendTrigrams.upper}
                lower={affinity.friendTrigrams.lower}
                styles={styles}
                theme={dynamicTheme}
              />
            </View>

            {/* Resonance badge */}
            <View style={styles.resonanceCard}>
              <Text style={styles.resonanceTitle}>
                {t(resonanceKeys[affinity.resonance].title)}
              </Text>
              <Text style={styles.resonanceDescription}>
                {t(resonanceKeys[affinity.resonance].description)}
              </Text>
              {affinity.sharedElements.length > 0 && (
                <Text style={styles.resonanceElements}>
                  {t('profile.affinityShared', { elements: affinity.sharedElements.map(e => ELEMENT_I18N_KEY[e] ? t(`data.trigrams.${ELEMENT_I18N_KEY[e]}` as any) : e).join(', ') })}
                </Text>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// ═══════════════════════════════════════════════════════════════════
// Sub-components
// ═══════════════════════════════════════════════════════════════════
function PersonCard({
  label, hexagramNumber, styles, theme,
}: {
  label: string;
  hexagramNumber: number | null;
  styles: any;
  theme: any;
}) {
  const { t } = useTranslation();
  const summary = hexagramNumber != null ? getHexagramSummary(hexagramNumber) : null;

  return (
    <View style={styles.personCard}>
      <Text style={styles.personLabel}>{label}</Text>
      {hexagramNumber != null ? (
        <>
          <HexagramVisual hexagramNumber={hexagramNumber} size="small" />
          <Text style={styles.personHexName} numberOfLines={2}>
            {summary?.name}
          </Text>
          <Text style={styles.personChinese}>{summary?.chinese}</Text>
        </>
      ) : (
        <>
          <Text style={styles.personPlaceholder}>☯︎</Text>
          <Text style={styles.personEmptyText}>{t('profile.affinityNotYetCast')}</Text>
        </>
      )}
    </View>
  );
}

function TrigramRow({
  label, upper, lower, styles, theme,
}: {
  label: string;
  upper: TrigramInfo;
  lower: TrigramInfo;
  styles: any;
  theme: any;
}) {
  const { t } = useTranslation();
  const upperElement = ELEMENT_I18N_KEY[upper.element] ? t(`data.trigrams.${ELEMENT_I18N_KEY[upper.element]}` as any) : upper.element;
  const lowerElement = ELEMENT_I18N_KEY[lower.element] ? t(`data.trigrams.${ELEMENT_I18N_KEY[lower.element]}` as any) : lower.element;

  return (
    <View style={styles.trigramRow}>
      <Text style={styles.trigramLabel}>{label}</Text>
      <View style={styles.trigramPair}>
        <View style={styles.trigramItem}>
          <Text style={styles.trigramSymbol}>{upper.symbol}</Text>
          <Text style={styles.trigramName}>{upper.name}</Text>
          <Text style={styles.trigramElement}>{upperElement}</Text>
        </View>
        <Text style={styles.trigramSeparator}>/</Text>
        <View style={styles.trigramItem}>
          <Text style={styles.trigramSymbol}>{lower.symbol}</Text>
          <Text style={styles.trigramName}>{lower.name}</Text>
          <Text style={styles.trigramElement}>{lowerElement}</Text>
        </View>
      </View>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════
// Styles
// ═══════════════════════════════════════════════════════════════════
const createStyles = (theme: any) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    loadingContainer: {
      flex: 1,
      backgroundColor: theme.colors.background,
      justifyContent: 'center',
      alignItems: 'center',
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
    backText: {
      fontSize: 32,
      color: theme.colors.goldPrimary,
      lineHeight: 36,
    },
    headerTitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      color: theme.colors.textPrimary,
    },
    scrollContent: {
      paddingHorizontal: theme.spacing.relaxed,
      paddingBottom: theme.spacing.spacious,
    },

    // Person cards pair
    pairRow: {
      flexDirection: 'row',
      gap: theme.spacing.default,
      marginBottom: theme.spacing.loose,
    },
    personCard: {
      flex: 1,
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.large,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.relaxed,
      gap: theme.spacing.compact,
    },
    personLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      fontWeight: theme.typography.fontWeight.semibold,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.wider,
      textTransform: 'uppercase',
    },
    personHexName: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    personChinese: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineS,
      color: theme.colors.goldMuted,
    },
    personPlaceholder: {
      fontSize: 40,
      color: theme.colors.textTertiary,
      opacity: 0.3,
    },
    personEmptyText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textTertiary,
      textAlign: 'center',
    },

    // Dividers
    divider: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.compact,
      marginVertical: theme.spacing.relaxed,
    },
    dividerLine: {
      flex: 1,
      height: StyleSheet.hairlineWidth,
      backgroundColor: theme.colors.border,
    },
    dividerText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.detailM,

      color: theme.colors.textTertiary,
    },

    // Convergence
    convergenceCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.large,
      borderWidth: 1,
      borderColor: withOpacity(theme.colors.goldMuted, theme.opacity.muted),
      padding: theme.spacing.relaxed,
      gap: theme.spacing.default,
    },
    convergenceInfo: {
      flex: 1,
      gap: 4,
    },
    convergenceName: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textPrimary,
    },
    convergenceChinese: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      color: theme.colors.goldMuted,
    },
    convergenceHint: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.detailM,

      color: theme.colors.textTertiary,
      marginTop: 4,
    },

    // Elements
    elementsSection: {
      gap: theme.spacing.default,
    },
    trigramRow: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.medium,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.default,
    },
    trigramLabel: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      fontWeight: theme.typography.fontWeight.semibold,
      color: theme.colors.textTertiary,
      letterSpacing: theme.typography.letterSpacing.wider,
      textTransform: 'uppercase',
      marginBottom: theme.spacing.compact,
    },
    trigramPair: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.default,
    },
    trigramItem: {
      alignItems: 'center',
      gap: 2,
    },
    trigramSymbol: {
      fontSize: 28,
      color: theme.colors.goldPrimary,
    },
    trigramName: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textPrimary,
    },
    trigramElement: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailS,
      color: theme.colors.textTertiary,
    },
    trigramSeparator: {
      fontSize: theme.typography.fontSize.bodyL,
      color: theme.colors.textTertiary,
    },

    // Resonance
    resonanceCard: {
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.large,
      borderWidth: 1,
      borderColor: withOpacity(theme.colors.goldMuted, theme.opacity.muted),
      padding: theme.spacing.relaxed,
      marginTop: theme.spacing.relaxed,
      gap: theme.spacing.compact,
    },
    resonanceTitle: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyL,
      color: theme.colors.goldPrimary,
    },
    resonanceDescription: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyS,

      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    resonanceElements: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.detailM,
      color: theme.colors.textTertiary,
      marginTop: theme.spacing.tight,
    },

    // Empty states
    emptyStateContainer: {
      paddingVertical: theme.spacing.spacious,
      alignItems: 'center',
    },
    emptyStateText: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.bodyM,

      color: theme.colors.textTertiary,
      textAlign: 'center',
      lineHeight: theme.typography.fontSize.bodyM * 1.5,
    },
    ctaButton: {
      marginTop: theme.spacing.relaxed,
      borderWidth: 1,
      borderColor: theme.colors.goldPrimary,
      borderRadius: theme.radius.medium,
      paddingVertical: theme.spacing.compact + 2,
      paddingHorizontal: theme.spacing.loose,
    },
    ctaButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldPrimary,
      letterSpacing: theme.typography.letterSpacing.wide,
    },
  });
