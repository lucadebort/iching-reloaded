import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTabSwipeNavigation } from '../../hooks/useTabSwipeNavigation';

type TabName = 'Cast' | 'Journal' | 'Browse' | 'Learn' | 'Friends';

interface SwipeableTabViewProps {
  children: React.ReactNode;
  currentTab: TabName;
  enabled?: boolean;
}

export function SwipeableTabView({ 
  children, 
  currentTab, 
  enabled = true 
}: SwipeableTabViewProps) {
  const { panResponder } = useTabSwipeNavigation({ currentTab, enabled });

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
