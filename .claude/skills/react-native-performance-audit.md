---
name: react-native-performance-audit
description: Comprehensive performance audit for React Native applications. Use when analyzing React Native or Expo apps for performance issues, optimization opportunities, memory leaks, bundle size problems, or rendering inefficiencies. Triggers on requests like "audit my app performance", "check for performance issues", "optimize my React Native app", "find memory leaks", "reduce bundle size", or "fix slow screens".
---

# React Native Performance Audit

Systematic performance analysis for React Native/Expo applications.

## Audit Workflow

1. **Discover** → Map codebase structure, identify entry points
2. **Analyze** → Check each category systematically
3. **Prioritize** → Rate by severity and impact
4. **Report** → Deliver actionable findings with fixes

## Phase 1: Discovery

Before auditing, understand the codebase:

```
Project root
├── app.json / app.config.js    → Expo/RN config
├── package.json                → Dependencies to audit
├── babel.config.js             → Transform plugins
├── metro.config.js             → Bundler config
├── src/ or app/
│   ├── screens/                → Screen components
│   ├── components/             → Shared components
│   ├── hooks/                  → Custom hooks
│   ├── stores/ or context/     → State management
│   ├── utils/                  → Helper functions
│   └── navigation/             → Navigation setup
└── assets/                     → Images, fonts
```

Run these commands to gather context:
- `find . -name "*.tsx" -o -name "*.ts" | head -50` → File structure
- `cat package.json | grep -A 100 dependencies` → Bundle analysis
- `du -sh assets/*` → Asset sizes

## Phase 2: Systematic Analysis

Check each category. Mark findings with severity.

### Severity Definitions

| Level | Impact | Examples |
|-------|--------|----------|
| 🔴 Critical | Crashes, freezes, >500ms delays | Memory leaks, infinite re-renders, blocking main thread |
| 🟠 High | Noticeable lag, janky animations | Missing memoization on lists, heavy sync operations |
| 🟡 Medium | Suboptimal but functional | Inline styles, unoptimized images, minor re-renders |
| 🟢 Low | Best practice violations | Code style, minor bundle bloat |

### 2.1 Re-render Issues

**Check for:**
- [ ] Inline functions in JSX props: `onPress={() => doThing()}`
- [ ] Inline objects/arrays: `style={{ margin: 10 }}`, `data={[1,2,3]}`
- [ ] Missing `React.memo()` on frequently-rendered components
- [ ] Missing `useMemo` for expensive computations
- [ ] Missing `useCallback` for callback props
- [ ] Context providers too high in tree (causes cascading re-renders)
- [ ] State stored too high (lifting state too far)

**Detection pattern:**
```typescript
// 🔴 Bad - new function every render
<Button onPress={() => handlePress(item.id)} />

// ✅ Good - stable reference
const handleItemPress = useCallback((id) => handlePress(id), []);
<Button onPress={handleItemPress} />
```

### 2.2 List Performance

**Check for:**
- [ ] Large lists without `FlatList` or `FlashList`
- [ ] Missing `keyExtractor` or using index as key
- [ ] Missing `getItemLayout` for fixed-height items
- [ ] Heavy `renderItem` functions (should be memoized)
- [ ] Missing `windowSize`, `maxToRenderPerBatch`, `initialNumToRender`
- [ ] Images in lists without proper caching (`expo-image` or `FastImage`)

**Optimal FlatList pattern:**
```typescript
<FlatList
  data={data}
  keyExtractor={item => item.id}
  renderItem={renderItem}  // Memoized externally
  getItemLayout={(_, index) => ({ length: 80, offset: 80 * index, index })}
  windowSize={5}
  maxToRenderPerBatch={10}
  removeClippedSubviews
/>
```

### 2.3 Animation Performance

**Check for:**
- [ ] Animations NOT using `useNativeDriver: true`
- [ ] Layout animations blocking JS thread
- [ ] `Animated.event` without native driver
- [ ] Heavy Three.js/WebGL without proper cleanup
- [ ] Missing `cancelAnimationFrame` in cleanup
- [ ] Reanimated worklets with JS-thread dependencies
- [ ] Gesture handlers not using native thread

**Pattern for Reanimated:**
```typescript
// ✅ Runs on UI thread
const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ translateX: offset.value }]
}));
```

### 2.4 Memory Leaks

**Check for:**
- [ ] `useEffect` without cleanup function
- [ ] Event listeners not removed: `addEventListener` without `removeEventListener`
- [ ] Timers not cleared: `setInterval`/`setTimeout` without `clearInterval`/`clearTimeout`
- [ ] Subscriptions not unsubscribed
- [ ] WebSocket connections not closed
- [ ] Animation values not cleaned up
- [ ] Navigation listeners without removal

**Required cleanup pattern:**
```typescript
useEffect(() => {
  const subscription = eventEmitter.subscribe(handler);
  const timer = setInterval(tick, 1000);
  
  return () => {
    subscription.unsubscribe();
    clearInterval(timer);
  };
}, []);
```

### 2.5 Bundle Size

**Check for:**
- [ ] Large dependencies: `moment` (use `dayjs`), `lodash` (use `lodash-es` or cherry-pick)
- [ ] Missing tree-shaking: importing whole libraries
- [ ] Unused dependencies in package.json
- [ ] Large assets bundled (should be loaded remotely)
- [ ] Missing code splitting for feature screens
- [ ] Duplicate dependencies (check with `npm ls`)

**Analyze with:**
```bash
npx react-native-bundle-visualizer  # For RN
npx expo-bundle-analyzer            # For Expo
```

### 2.6 Image & Asset Optimization

**Check for:**
- [ ] Large images not resized for device
- [ ] Missing `expo-image` or `react-native-fast-image` (caching)
- [ ] No progressive loading or placeholders
- [ ] SVGs imported without optimization
- [ ] Fonts loaded synchronously (blocking render)
- [ ] Assets in bundle that should be CDN-hosted

### 2.7 Navigation Performance

**Check for:**
- [ ] Heavy screens not lazy-loaded
- [ ] Screens doing work before focus (`useFocusEffect` needed)
- [ ] Deep navigation state serialization issues
- [ ] Missing `detachInactiveScreens`
- [ ] Tab screens all mounting at once

**Lazy screen pattern:**
```typescript
const HeavyScreen = React.lazy(() => import('./HeavyScreen'));
// Or with React Navigation
<Stack.Screen 
  name="Heavy"
  component={HeavyScreen}
  options={{ lazy: true }}
/>
```

### 2.8 Storage & Data

**Check for:**
- [ ] Synchronous storage reads blocking render
- [ ] Large objects in AsyncStorage (should be split)
- [ ] Missing data caching strategy
- [ ] Fetching data without deduplication
- [ ] No loading/error states (causes re-fetches)

### 2.9 State Management

**Check for:**
- [ ] Single large context causing global re-renders
- [ ] Redux without proper selectors (`useSelector` without memoization)
- [ ] Zustand stores not properly segmented
- [ ] State updates in render (infinite loop risk)

## Phase 3: Report Format

Generate findings using this structure:

```markdown
# Performance Audit: [App Name]

## Executive Summary
[2-3 sentences: overall health, critical issues count, top priority]

## Critical Issues (Fix Immediately)

### [Issue Title]
- **Location:** `src/screens/HomeScreen.tsx:45-67`
- **Severity:** 🔴 Critical
- **Impact:** [What breaks/slows down]
- **Current code:**
  ```typescript
  // problematic code
  ```
- **Fix:**
  ```typescript
  // corrected code
  ```

## High Priority Issues
[Same format]

## Medium Priority Issues
[Same format]

## Recommendations
1. [Prioritized action item]
2. [Prioritized action item]

## Monitoring Suggestions
- Add Flipper performance plugin
- Implement `why-did-you-render` in dev
- Add Sentry performance monitoring
```

## Quick Reference: Common Fixes

| Issue | Quick Fix |
|-------|-----------|
| Inline function | Wrap with `useCallback` |
| Inline style object | Move to `StyleSheet.create` or `useMemo` |
| Missing memo | Wrap component with `React.memo()` |
| List perf | Switch to `FlashList`, add `keyExtractor` |
| Animation jank | Add `useNativeDriver: true` |
| Memory leak | Add cleanup in `useEffect` return |
| Large bundle | Audit deps, lazy-load screens |

## Tools Reference

See `references/tools-and-monitoring.md` for:
- Flipper setup
- Reactotron configuration
- Performance monitoring libraries
- Bundle analysis tools