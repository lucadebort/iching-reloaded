import { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

/**
 * Skeleton loading placeholder with subtle pulse animation
 */
export function Skeleton({ 
  width = '100%', 
  height = 20, 
  borderRadius = 4,
  style 
}: SkeletonProps) {
  const { theme } = useTheme();
  const pulseAnim = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.4,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);

  return (
    <Animated.View
      style={[
        {
          width: width as number,
          height,
          borderRadius,
          backgroundColor: theme.colors.surface,
          opacity: pulseAnim,
        },
        style,
      ]}
    />
  );
}

interface SkeletonTextProps {
  lines?: number;
  lineHeight?: number;
  lastLineWidth?: string;
  style?: ViewStyle;
}

/**
 * Skeleton for text content with multiple lines
 */
export function SkeletonText({ 
  lines = 3, 
  lineHeight = 16,
  lastLineWidth = '60%',
  style 
}: SkeletonTextProps) {
  const { theme } = useTheme();

  return (
    <View style={[styles.textContainer, style]}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          width={index === lines - 1 ? lastLineWidth : '100%'}
          height={lineHeight}
          borderRadius={theme.radius.subtle}
          style={{ marginBottom: index < lines - 1 ? 8 : 0 }}
        />
      ))}
    </View>
  );
}

interface SkeletonCardProps {
  style?: ViewStyle;
}

/**
 * Skeleton for stat cards (like ProfileScreen stats)
 */
export function SkeletonStatCard({ style }: SkeletonCardProps) {
  const { theme } = useTheme();

  return (
    <View style={[styles.statCard, { backgroundColor: theme.colors.surface }, style]}>
      <Skeleton width={60} height={32} borderRadius={theme.radius.subtle} />
      <View style={{ height: 8 }} />
      <Skeleton width={80} height={12} borderRadius={theme.radius.subtle} />
    </View>
  );
}

/**
 * Skeleton for reading list items
 */
export function SkeletonReadingItem({ style }: SkeletonCardProps) {
  const { theme } = useTheme();

  return (
    <View style={[styles.readingItem, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, style]}>
      {/* Hexagram visual placeholder */}
      <View style={styles.readingLeft}>
        <Skeleton width={40} height={60} borderRadius={theme.radius.subtle} />
      </View>
      
      {/* Content placeholder */}
      <View style={styles.readingContent}>
        <Skeleton width="70%" height={18} borderRadius={theme.radius.subtle} />
        <View style={{ height: 6 }} />
        <Skeleton width="90%" height={14} borderRadius={theme.radius.subtle} />
        <View style={{ height: 6 }} />
        <Skeleton width="40%" height={12} borderRadius={theme.radius.subtle} />
      </View>
    </View>
  );
}

/**
 * Skeleton for navigation cards (like Insights, Settings, About links)
 */
export function SkeletonNavCard({ style }: SkeletonCardProps) {
  const { theme } = useTheme();

  return (
    <View style={[styles.navCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, style]}>
      <View style={styles.navCardContent}>
        <Skeleton width="50%" height={18} borderRadius={theme.radius.subtle} />
        <View style={{ height: 6 }} />
        <Skeleton width="70%" height={14} borderRadius={theme.radius.subtle} />
      </View>
      <Skeleton width={24} height={24} borderRadius={theme.radius.medium} />
    </View>
  );
}

/**
 * Skeleton for hexagram detail header
 */
export function SkeletonHexagramHeader({ style }: SkeletonCardProps) {
  const { theme } = useTheme();

  return (
    <View style={[styles.hexagramHeader, style]}>
      {/* Hexagram visual */}
      <Skeleton width={80} height={120} borderRadius={theme.radius.medium} />
      <View style={{ height: 16 }} />
      {/* Title */}
      <Skeleton width={200} height={28} borderRadius={theme.radius.subtle} />
      <View style={{ height: 8 }} />
      {/* Subtitle */}
      <Skeleton width={150} height={16} borderRadius={theme.radius.subtle} />
    </View>
  );
}

/**
 * Full ProfileScreen skeleton
 */
export function ProfileScreenSkeleton() {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <SkeletonStatCard />
        <SkeletonStatCard />
        <SkeletonStatCard />
        <SkeletonStatCard />
      </View>

      {/* Nav cards */}
      <SkeletonNavCard style={{ marginBottom: 12 }} />
      
      {/* Recent readings section */}
      <View style={{ marginBottom: 16 }}>
        <Skeleton width={120} height={14} borderRadius={theme.radius.subtle} style={{ marginBottom: 12 }} />
        <SkeletonReadingItem style={{ marginBottom: 8 }} />
        <SkeletonReadingItem style={{ marginBottom: 8 }} />
        <SkeletonReadingItem />
      </View>

      {/* More nav cards */}
      <SkeletonNavCard style={{ marginBottom: 12 }} />
      <SkeletonNavCard />
    </View>
  );
}

/**
 * Full HistoryScreen skeleton
 */
export function HistoryScreenSkeleton() {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Search bar placeholder */}
      <Skeleton 
        width="100%" 
        height={44} 
        borderRadius={theme.radius.medium} 
        style={{ marginBottom: 16 }}
      />
      
      {/* Reading items */}
      <SkeletonReadingItem style={{ marginBottom: 8 }} />
      <SkeletonReadingItem style={{ marginBottom: 8 }} />
      <SkeletonReadingItem style={{ marginBottom: 8 }} />
      <SkeletonReadingItem style={{ marginBottom: 8 }} />
      <SkeletonReadingItem />
    </View>
  );
}

/**
 * Skeleton for 8x8 heatmap grid (InsightsScreen)
 */
export function InsightsScreenSkeleton() {
  const { theme } = useTheme();
  
  const GRID_SIZE = 8;
  const cellSize = 32;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header area placeholder */}
      <View style={{ alignItems: 'center', marginBottom: 24 }}>
        <Skeleton width={180} height={24} borderRadius={theme.radius.subtle} style={{ marginBottom: 8 }} />
        <Skeleton width={240} height={14} borderRadius={theme.radius.subtle} />
      </View>

      {/* Grid placeholder */}
      <View style={styles.heatmapContainer}>
        {/* Column labels */}
        <View style={[styles.heatmapRow, { marginLeft: cellSize + 4 }]}>
          {Array.from({ length: GRID_SIZE }).map((_, i) => (
            <Skeleton 
              key={`col-${i}`} 
              width={cellSize} 
              height={12} 
              borderRadius={theme.radius.subtle}
              style={{ marginHorizontal: 1 }}
            />
          ))}
        </View>
        
        {/* Grid rows */}
        {Array.from({ length: GRID_SIZE }).map((_, rowIndex) => (
          <View key={`row-${rowIndex}`} style={styles.heatmapRow}>
            {/* Row label */}
            <Skeleton 
              width={cellSize} 
              height={12} 
              borderRadius={theme.radius.subtle}
              style={{ marginRight: 4 }}
            />
            {/* Cells */}
            {Array.from({ length: GRID_SIZE }).map((_, colIndex) => (
              <Skeleton
                key={`cell-${rowIndex}-${colIndex}`}
                width={cellSize}
                height={cellSize}
                borderRadius={theme.radius.subtle}
                style={{ margin: 1 }}
              />
            ))}
          </View>
        ))}
      </View>

      {/* Legend placeholder */}
      <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 24 }}>
        <Skeleton width={200} height={14} borderRadius={theme.radius.subtle} />
      </View>
    </View>
  );
}

/**
 * Skeleton for friend cards (CommunityScreen Soul Friends tab)
 */
export function SkeletonFriendCard({ style }: SkeletonCardProps) {
  const { theme } = useTheme();

  return (
    <View style={[styles.friendCard, style]}>
      {/* Hexagram visual placeholder */}
      <Skeleton width={28} height={40} borderRadius={theme.radius.subtle} />
      {/* Info placeholder */}
      <View style={styles.friendCardInfo}>
        <Skeleton width="50%" height={18} borderRadius={theme.radius.subtle} />
        <View style={{ height: 4 }} />
        <Skeleton width="70%" height={14} borderRadius={theme.radius.subtle} />
      </View>
    </View>
  );
}

/**
 * Loading skeleton for the Soul Friends list
 */
export function FriendsListSkeleton() {
  const { theme } = useTheme();

  return (
    <View style={styles.friendsListContainer}>
      {/* Search bar skeleton */}
      <Skeleton width="100%" height={44} borderRadius={theme.radius.medium} style={{ marginHorizontal: 8, marginBottom: 16 }} />
      {/* Section A */}
      <Skeleton width={16} height={12} borderRadius={theme.radius.subtle} style={{ marginLeft: 16, marginBottom: 8 }} />
      <SkeletonFriendCard style={{ marginBottom: 4 }} />
      <SkeletonFriendCard style={{ marginBottom: 16 }} />
      {/* Section B */}
      <Skeleton width={16} height={12} borderRadius={theme.radius.subtle} style={{ marginLeft: 16, marginBottom: 8 }} />
      <SkeletonFriendCard />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  textContainer: {
    width: '100%',
  },
  statCard: {
    flex: 1,
    minWidth: '47%',
    maxWidth: '48%',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  readingItem: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  readingLeft: {
    marginRight: 12,
  },
  readingContent: {
    flex: 1,
    justifyContent: 'center',
  },
  navCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  navCardContent: {
    flex: 1,
  },
  hexagramHeader: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  heatmapContainer: {
    alignItems: 'center',
  },
  heatmapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 1,
  },
  friendCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 16,
  },
  friendCardInfo: {
    flex: 1,
  },
  friendsListContainer: {
    padding: 16,
  },
});
