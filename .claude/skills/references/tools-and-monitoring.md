# Performance Tools & Monitoring

## Development Tools

### Flipper
React Native's official debugging platform.

**Setup:**
```bash
# Install Flipper desktop app from flipper.dev
# RN 0.62+ includes Flipper by default
```

**Key plugins:**
- **React DevTools** → Component tree, props inspection
- **Performance** → Frame rate, JS thread usage
- **Network** → API call timing
- **Hermes Debugger** → Profiling for Hermes engine

### Reactotron
Alternative debugging tool with timeline features.

```bash
npm install --save-dev reactotron-react-native
```

```typescript
// ReactotronConfig.ts
import Reactotron from 'reactotron-react-native';

Reactotron
  .configure({ name: 'MyApp' })
  .useReactNative({ asyncStorage: true })
  .connect();
```

### why-did-you-render
Detects unnecessary re-renders in development.

```bash
npm install @welldone-software/why-did-you-render --save-dev
```

```typescript
// wdyr.ts (import FIRST in index.js)
import React from 'react';

if (__DEV__) {
  const whyDidYouRender = require('@welldone-software/why-did-you-render');
  whyDidYouRender(React, {
    trackAllPureComponents: true,
    logOnDifferentValues: true,
  });
}
```

## Bundle Analysis

### React Native Bundle Visualizer
```bash
npx react-native-bundle-visualizer
# Opens interactive treemap in browser
```

### Expo Bundle Analyzer
```bash
npx expo install expo-bundle-analyzer
npx expo-bundle-analyzer
```

### Source Map Explorer
```bash
npm install -g source-map-explorer
source-map-explorer bundle.js bundle.js.map
```

## Production Monitoring

### Sentry Performance
```bash
npx expo install @sentry/react-native
```

```typescript
import * as Sentry from '@sentry/react-native';

Sentry.init({
  dsn: 'YOUR_DSN',
  tracesSampleRate: 0.2,
  profilesSampleRate: 0.1,
});

// Wrap navigation for auto-instrumentation
export default Sentry.wrap(App);
```

### Firebase Performance
```bash
npm install @react-native-firebase/perf
```

```typescript
import perf from '@react-native-firebase/perf';

// Custom trace
const trace = await perf().startTrace('custom_trace');
// ... do work
await trace.stop();
```

## Quick Profiling Commands

```bash
# Check bundle size
du -sh android/app/build/outputs/apk/release/*.apk
du -sh ios/build/Build/Products/Release-iphoneos/*.app

# Find large files in project
find . -type f -size +500k | grep -v node_modules | grep -v .git

# List dependencies by size
npm ls --all --json | npx bundle-phobia-cli
```

## Performance Metrics to Track

| Metric | Target | Tool |
|--------|--------|------|
| TTI (Time to Interactive) | < 3s | Sentry, Firebase |
| FPS during scroll | 60fps | Flipper, Systrace |
| JS thread usage | < 16ms/frame | Flipper |
| Memory growth | Stable | Flipper, Xcode |
| Bundle size | < 10MB (compressed) | Bundle analyzer |