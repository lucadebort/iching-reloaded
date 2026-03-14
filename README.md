# I Ching App - Native

A contemplative mobile application for I Ching (Book of Changes) consultations, built with React Native and Expo.

## Features

- **Hexagram Casting**: Cast hexagrams using the three-coin method or yarrow stalk simulation
- **64 Hexagrams**: Browse all 64 hexagrams with full interpretations
- **Reading History**: Save and review your consultation history
- **Learning System**: Practice trigram recognition and drawing with spaced repetition
- **Dark Mode**: Support for light, dark, and true black themes
- **Accessibility**: Full screen reader support and WCAG AA compliance

## Tech Stack

- **React Native** with **Expo** (~54.0)
- **TypeScript** for type safety
- **React Navigation** for navigation
- **SQLite** (expo-sqlite) for persistent storage
- **AsyncStorage** for preferences and learning progress
- **Expo Haptics** for tactile feedback

## Project Structure

```
src/
├── components/        # Reusable UI components
│   ├── casting/      # Coin flip and casting flow
│   ├── hexagram/     # Hexagram visualization
│   ├── learning/     # Learning practice components
│   ├── navigation/   # Tab bar and navigation
│   └── ui/          # Generic UI components (EmptyState, etc.)
├── contexts/         # React contexts (Theme)
├── design/          # Design tokens (theme, colors, haptics)
├── features/        # Feature screens
│   ├── about/       # About screen
│   ├── browse/      # Hexagram browser
│   ├── cast/        # Casting flow
│   ├── community/   # Community features (coming soon)
│   ├── learning/    # Learning system
│   ├── onboarding/  # Onboarding flow
│   └── profile/     # Profile and history
├── lib/             # Business logic
│   ├── casting.ts   # Casting algorithms
│   ├── hexagram-*.ts # Hexagram data and calculations
│   ├── learning.ts  # Spaced repetition (SM-2)
│   └── storage.ts   # Database operations
└── utils/           # Utilities (validation, logger, etc.)
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

## Development

### Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

### Code Quality

- TypeScript for type safety
- ESLint for code quality (recommended)
- Prettier for code formatting (recommended)

## Architecture

### State Management

- **Local State**: React hooks (useState, useReducer)
- **Context API**: Theme preferences
- **AsyncStorage**: User preferences, learning progress
- **SQLite**: Reading history

### Data Flow

1. **Casting**: User casts → Calculate hexagram → Save to SQLite → Navigate to detail
2. **Learning**: Load progress → Practice → Update SM-2 algorithm → Save progress
3. **Theme**: System preference → User override → Context → All components

### Performance

- **Lazy Loading**: Hexagram data loaded on-demand
- **Memoization**: React.memo for expensive components
- **FlatList Optimization**: getItemLayout, removeClippedSubviews
- **Code Splitting**: Dynamic imports for large data files

## Design System

The app uses a custom design system with:
- Semantic color tokens (light, dark, trueBlack)
- Typography scale (serif for headings, sans for body)
- Spacing system (tight, compact, default, relaxed, spacious, vast)
- Border radius tokens
- Haptic feedback patterns

See `src/design/theme.ts` for full design tokens.

## Accessibility

- Screen reader support (accessibilityLabel, accessibilityRole)
- Dynamic type support (allowFontScaling)
- WCAG AA color contrast compliance
- Keyboard navigation support

## Contributing

1. Create a feature branch
2. Make your changes
3. Write/update tests
4. Commit with descriptive messages
5. Submit a pull request

## License

Private - All rights reserved

## Related Projects

- **Synchronicity Design System**: Design system for contemplative applications
  - Location: `/Users/lucadebortoli/Desktop/projects/synchronicity-design-system`

## Documentation

- [Architecture Overview](./docs/ARCHITECTURE.md)
- [Accessibility Improvements](./docs/ACCESSIBILITY_IMPROVEMENTS.md)
- [Widget Implementation](./docs/WIDGET_IMPLEMENTATION.md)
- [Monetization Strategy](./MONETIZATION_STRATEGY.md)
- [Onboarding Strategy](./ONBOARDING_STRATEGY.md)

