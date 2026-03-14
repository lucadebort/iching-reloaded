# Architecture Overview

## High-Level Architecture

The I Ching app follows a feature-based architecture with clear separation of concerns:

```
┌─────────────────────────────────────────┐
│           App.tsx (Root)                 │
│  - Error Boundary                        │
│  - Navigation Setup                      │
│  - Theme Provider                        │
└─────────────────────────────────────────┘
                    │
        ┌───────────┴───────────┐
        │                       │
┌───────▼────────┐    ┌─────────▼────────┐
│  Tab Navigator │    │ Stack Navigator  │
│  (Main Tabs)   │    │  (Detail Views)  │
└───────┬────────┘    └─────────┬────────┘
        │                       │
   ┌────┴────┬──────────┬────────┴────┐
   │        │          │             │
┌──▼──┐ ┌──▼──┐  ┌────▼────┐  ┌────▼────┐
│Cast │ │Browse│  │ Learn  │  │Community│
└──┬──┘ └──┬──┘  └────┬────┘  └────┬────┘
   │        │          │             │
   └────────┴──────────┴─────────────┘
              │
      ┌───────▼────────┐
      │  Components    │
      │  - Reusable UI │
      │  - Business    │
      └───────┬────────┘
              │
      ┌───────▼────────┐
      │  Lib Layer     │
      │  - Storage     │
      │  - Calculations│
      │  - Algorithms  │
      └────────────────┘
```

## Data Layer

### Storage Strategy

1. **SQLite** (expo-sqlite)
   - Readings table: All consultation history
   - Fast queries, persistent storage
   - Used for: Reading history, notes

2. **AsyncStorage** (@react-native-async-storage)
   - Key-value storage
   - Used for: User preferences, learning progress, onboarding status

### Data Flow

```
User Action
    │
    ▼
Component Handler
    │
    ▼
Lib Function (storage.ts, learning.ts, etc.)
    │
    ▼
Storage Layer (SQLite/AsyncStorage)
    │
    ▼
State Update (useState/Context)
    │
    ▼
UI Re-render
```

## Component Architecture

### Component Types

1. **Screen Components** (`src/features/`)
   - Full-screen views
   - Handle navigation
   - Manage screen-level state
   - Example: `CastScreen.tsx`, `BrowseScreen.tsx`

2. **Feature Components** (`src/components/`)
   - Reusable within features
   - Business logic included
   - Example: `CastingFlow.tsx`, `TrigramCard.tsx`

3. **UI Components** (`src/components/ui/`)
   - Generic, reusable UI
   - No business logic
   - Example: `EmptyState.tsx`

### Component Patterns

- **Container/Presenter**: Screens are containers, components are presenters
- **Compound Components**: Complex components broken into smaller pieces
- **Render Props**: Used sparingly for flexibility

## State Management

### Local State (useState)

Used for:
- Form inputs
- UI state (loading, errors)
- Component-specific state

### Context API

Used for:
- Theme preferences (`ThemeContext`)
- Global app state (future: user session)

### Async State

- AsyncStorage for persistence
- SQLite for complex queries
- No global state management library (Zustand/Redux) - not needed yet

## Navigation

### Structure

```
RootStackNavigator
├── MainTabs (BottomTabNavigator)
│   ├── Cast
│   ├── Browse
│   ├── Learn
│   └── Community
└── Modal Stack
    ├── ReadingDetail
    ├── HexagramDetail
    ├── Profile
    ├── History
    └── Learning Screens
```

### Navigation Patterns

- **Tab Navigation**: Main app sections
- **Stack Navigation**: Detail views, modals
- **Type Safety**: Full TypeScript support via `src/types/navigation.ts`

## Performance Optimizations

### Lazy Loading

- Hexagram data loaded on-demand
- Reduces initial bundle size by ~47KB
- Improves app startup time

### Memoization

- `React.memo` for expensive components
- `useMemo` for computed values
- `useCallback` for stable function references

### FlatList Optimization

- `getItemLayout` for known item sizes
- `removeClippedSubviews` for memory efficiency
- Optimized `windowSize` and `maxToRenderPerBatch`

## Error Handling

### Error Boundary

- Global error boundary in `App.tsx`
- Catches React component errors
- Shows user-friendly error UI

### Error Logging

- Structured logger (`src/utils/logger.ts`)
- Errors always logged (even in production)
- Debug logs only in development

## Testing Strategy

### Unit Tests

- Business logic (hexagram calculations, SM-2 algorithm)
- Utilities (validation, formatting)
- Location: `src/**/__tests__/`

### Integration Tests

- Component rendering
- Navigation flows
- Storage operations

### Test Setup

- Jest with jest-expo preset
- React Native Testing Library
- Mocks for AsyncStorage, SQLite, Haptics

## Security

### Input Validation

- All user inputs validated (`src/utils/validation.ts`)
- XSS prevention in notes
- Length limits enforced

### Data Sanitization

- Notes sanitized before storage
- Hexagram numbers validated
- Reading IDs validated

## Accessibility

### Screen Reader Support

- `accessibilityLabel` on all interactive elements
- `accessibilityRole` for semantic meaning
- `accessibilityHint` for additional context

### Dynamic Type

- `allowFontScaling` for text content
- Fixed sizes for UI elements
- Respects system font size preferences

## Future Architecture Considerations

### Potential Improvements

1. **State Management**: Consider Zustand if global state grows
2. **Data Layer**: Repository pattern for better testability
3. **Component Library**: Migrate to Synchronicity Design System
4. **Offline Support**: Service worker for web, better caching
5. **Analytics**: Privacy-respecting analytics integration

## Design Decisions

### Why No Redux/Zustand?

- Current state needs are simple
- Context API sufficient for theme
- AsyncStorage/SQLite handle persistence
- Can migrate later if needed

### Why Custom Theme System?

- Aligns with Synchronicity DS principles
- Full control over design tokens
- Easy to migrate to DS later
- No external dependencies

### Why SQLite for Readings?

- Fast queries for history
- Complex data (notes, timestamps)
- Better than AsyncStorage for structured data
- Native performance

