import { Platform } from 'react-native';

let WidgetReload: { reloadAllTimelines: () => void } | null = null;

if (Platform.OS === 'ios') {
  try {
    const { requireNativeModule } = require('expo-modules-core');
    WidgetReload = requireNativeModule('WidgetReload');
  } catch {
    // Module not available — widget will refresh on its own timeline
  }
}

/**
 * Reload all WidgetKit timelines, causing widgets to refresh immediately.
 * Falls back silently if the native module isn't available.
 */
export function reloadAllTimelines(): void {
  try {
    WidgetReload?.reloadAllTimelines();
  } catch {
    // Silently ignore — widget refreshes on its 30-min timeline
  }
}
