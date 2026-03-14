# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Error Boundary component to catch and handle React errors gracefully
- TypeScript navigation types with proper type safety
- Lazy loading for hexagram data to improve initial load performance
- Structured logger utility with dev/prod modes
- Input validation for user inputs (notes, hexagram numbers, lines)
- Search functionality in History screen with grid/list toggle
- Testing infrastructure with Jest and React Native Testing Library
- Performance optimizations: memoization, FlatList improvements
- Accessibility improvements: screen reader labels, focus management
- Reusable EmptyState component for consistent empty state UX
- Comprehensive README and architecture documentation

### Fixed
- Animation memory leaks in ThreeCoins component (useRef for Animated.Value)
- Missing dependency arrays in useEffect hooks
- TypeScript navigation type errors (removed all @ts-ignore comments)
- Console.log cleanup - replaced with structured logger

### Changed
- Hexagram data loading: now lazy-loaded instead of loaded on app start
- History screen: added search and grid/list view toggle
- Empty states: improved with consistent styling and action buttons
- Component organization: prepared for Synchronicity Design System integration

### Performance
- Reduced initial bundle size by ~47KB (lazy loading hexagram data)
- Improved FlatList scroll performance with getItemLayout
- Added memoization to prevent unnecessary re-renders
- Optimized FlatList props for better memory usage

### Accessibility
- Added accessibility labels to all interactive elements
- Improved screen reader support throughout the app
- Added accessibility hints for better context
- Support for dynamic type scaling

## [1.0.0] - Initial Release

### Added
- Hexagram casting with three-coin method
- Browse all 64 hexagrams
- Reading history with notes
- Learning system with spaced repetition (SM-2)
- Dark mode support (light, dark, true black)
- Onboarding flow
- Profile screen with statistics

---

## How to Update This Changelog

When making changes:

1. Add entries under `[Unreleased]` section
2. Use appropriate categories: Added, Changed, Deprecated, Removed, Fixed, Security
3. Be descriptive but concise
4. Link to related issues/PRs if applicable
5. When releasing, move `[Unreleased]` to a new version number

### Categories

- **Added**: New features
- **Changed**: Changes in existing functionality
- **Deprecated**: Soon-to-be removed features
- **Removed**: Removed features
- **Fixed**: Bug fixes
- **Security**: Security fixes

