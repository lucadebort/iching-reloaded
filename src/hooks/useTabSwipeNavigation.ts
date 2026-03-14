import { useCallback, useRef, useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import { PanResponder, GestureResponderEvent, PanResponderGestureState } from 'react-native';
import { haptics } from '../design/haptics';

// Tab order matches the Tab.Navigator screen order (left → right)
const TAB_ORDER = ['Browse', 'Cast', 'Journal', 'Learn', 'Friends'] as const;
type TabName = typeof TAB_ORDER[number];

interface UseTabSwipeNavigationOptions {
  currentTab: TabName;
  enabled?: boolean;
}

export function useTabSwipeNavigation({
  currentTab,
  enabled = true
}: UseTabSwipeNavigationOptions) {
  const navigation = useNavigation();
  const currentIndex = TAB_ORDER.indexOf(currentTab);

  // Use refs so PanResponder callbacks always see latest values
  const stateRef = useRef({ currentIndex, enabled });
  stateRef.current = { currentIndex, enabled };

  const navigateToTab = useCallback((direction: 'left' | 'right') => {
    const { currentIndex: idx } = stateRef.current;
    const newIndex = direction === 'left'
      ? idx + 1
      : idx - 1;

    if (newIndex >= 0 && newIndex < TAB_ORDER.length) {
      haptics.selection();
      navigation.navigate(TAB_ORDER[newIndex] as never);
    }
  }, [navigation]);

  const panResponder = useMemo(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (
        _evt: GestureResponderEvent,
        gestureState: PanResponderGestureState
      ) => {
        const { dx, dy } = gestureState;
        return stateRef.current.enabled && Math.abs(dx) > 20 && Math.abs(dy) < 20;
      },
      onPanResponderRelease: (
        _evt: GestureResponderEvent,
        gestureState: PanResponderGestureState
      ) => {
        const { dx, vx } = gestureState;
        const { currentIndex: idx } = stateRef.current;

        const isSignificantSwipe = Math.abs(dx) > 50 || Math.abs(vx) > 0.5;

        if (isSignificantSwipe) {
          if (dx < 0 && idx < TAB_ORDER.length - 1) {
            navigateToTab('left');
          } else if (dx > 0 && idx > 0) {
            navigateToTab('right');
          }
        }
      },
    }),
  [navigateToTab]);

  return {
    panResponder,
    canSwipeLeft: currentIndex < TAB_ORDER.length - 1,
    canSwipeRight: currentIndex > 0,
  };
}
