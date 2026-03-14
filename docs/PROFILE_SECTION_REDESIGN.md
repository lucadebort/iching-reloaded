# Profile/You Section Redesign

> Analysis and proposal for rebuilding the "You" section of the I Ching app.
> Created: January 5, 2026

---

## Table of Contents

1. [Critical Legal Issues](#critical-legal-issues)
2. [Logged-In vs Everyone: Feature Matrix](#logged-in-vs-everyone-feature-matrix)
3. [Proposed Section Structure](#proposed-section-structure)
4. [Proposed File Structure](#proposed-file-structure)
5. [Detailed Changes Needed](#detailed-changes-needed)
6. [UI Aesthetics Guidelines](#ui-aesthetics-guidelines)
7. [Open Questions](#open-questions)

---

## Critical Legal Issues

Before proceeding with the UI redesign, there are **blocking legal compliance issues** that must be addressed:

| Issue | Status | Action Required |
|-------|--------|-----------------|
| **Privacy Policy** | ❌ Missing | Must create and link - App Store requirement |
| **Terms of Service** | ❌ Missing | Must create and link - App Store requirement |
| **Account Deletion** | ❌ Missing | Required by Apple since 2022 for apps with accounts |
| **Data Export** | 🔄 "Coming Soon" | GDPR right (Art. 20) - need to implement |
| **Misleading Sync Promise** | ⚠️ | UI says "sync across devices" but no cloud sync exists |

### Current State of User Data

- All user data is **100% local** to the device
- No cloud synchronization is implemented
- Authentication is Apple Sign In only, stored in AsyncStorage
- Supabase is configured but **not connected** for user sync

---

## Logged-In vs Everyone: Feature Matrix

Recommended split to encourage sign-ups while providing value to anonymous users:

| Feature | Anonymous | Signed In | Premium |
|---------|-----------|-----------|---------|
| **Cast Readings** | ✅ Unlimited | ✅ Unlimited | ✅ Unlimited |
| **View History** | ✅ Last 10 | ✅ Unlimited | ✅ Unlimited |
| **Hexagram Insights Grid** | ❌ Teaser only | ✅ Full access | ✅ Full access |
| **Learning Progress** | ✅ Local only | ✅ + Cloud backup | ✅ + Cloud backup |
| **AI Oracle** | ✅ 2/day | ✅ 3/day | ✅ Unlimited |
| **Cloud Sync** | ❌ | ❌ (show as "coming soon") | ✅ (when implemented) |
| **Data Export** | ❌ | ✅ | ✅ |
| **Delete Account** | ❌ | ✅ | ✅ |
| **Themes** | ✅ 2 (Light/Dark) | ✅ 4 (all) | ✅ 4 (all) |
| **Yarrow Stalks Method** | ❌ | ❌ | ✅ |

### Reasoning

Give enough value to anonymous users to appreciate the app, but gate *historical insights* and *unlimited history* behind sign-in. This creates a natural incentive without being predatory.

---

## Proposed Section Structure

Three main sections aligned with the app's philosophy of "Temple, not app":

```
╔══════════════════════════════════════════════════════════════╗
║  YOU                                          [Close ✕]     ║
║  Practice · Progress · Presence                              ║
╠══════════════════════════════════════════════════════════════╣
║                                                              ║
║  ┌─ JOURNEY ─────────────────────────────────────────────┐   ║
║  │  Your Journey Card (stats, philosophical text)        │   ║
║  │  [12 consultations] [8/64 hexagrams] [45 days]       │   ║
║  └───────────────────────────────────────────────────────┘   ║
║                                                              ║
║  ═══════════════════════════════════════════════════════════ ║
║                                                              ║
║  📚 PROGRESS                                                 ║
║     ├─ Recent Readings (last 5)                             ║
║     ├─ History → Full reading history                       ║
║     └─ Insights → Hexagram encounter patterns               ║
║                                                              ║
║  ⚙️ SETTINGS                                                 ║
║     ├─ Account (Sign in / Profile / Delete account)         ║
║     ├─ Premium (subscription management)                    ║
║     ├─ Appearance (themes)                                  ║
║     ├─ Notifications (coming soon)                          ║
║     └─ Data & Privacy (export, delete data)                 ║
║                                                              ║
║  ℹ️ ABOUT                                                    ║
║     ├─ Philosophy                                           ║
║     ├─ Translation & Sources                                ║
║     ├─ Method                                               ║
║     ├─ Privacy Policy                                       ║
║     ├─ Terms of Service                                     ║
║     └─ App Version                                          ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
```

---

## Proposed File Structure

```
src/features/profile/
├── ProfileScreen.tsx          # Main "You" hub
├── sections/
│   ├── JourneySection.tsx     # Stats hero card
│   ├── ProgressSection.tsx    # Recent readings + links
│   └── NavigationSection.tsx  # Settings/About links
│
├── progress/
│   ├── HistoryScreen.tsx      # (existing, enhanced)
│   └── InsightsScreen.tsx     # (existing, enhanced)
│
├── settings/
│   ├── SettingsScreen.tsx     # Main settings hub
│   ├── AccountSection.tsx     # Account management
│   ├── AppearanceSection.tsx  # Themes
│   ├── PrivacySection.tsx     # Data export, deletion
│   └── NotificationsSection.tsx # (coming soon)
│
├── about/
│   ├── AboutScreen.tsx        # (existing, enhanced)
│   ├── PrivacyPolicyScreen.tsx # NEW - Required!
│   └── TermsOfServiceScreen.tsx # NEW - Required!
│
└── components/
    ├── SectionHeader.tsx      # Reusable section headers
    └── NavigationCard.tsx     # Reusable nav card
```

---

## Detailed Changes Needed

### 1. ProfileScreen.tsx - Simplify as hub

- Remove inline Account/Premium cards
- Organize into clear sections with headers
- Add section dividers

### 2. SettingsScreen.tsx - Expand

- Move Account management here (Sign in/out, delete account)
- Add "Data & Privacy" section
- Add "Delete Account" functionality (Apple requirement)
- Add "Export Data" functionality (GDPR)

### 3. AboutScreen.tsx - Add legal links

- Add tappable Privacy Policy link
- Add tappable Terms of Service link
- Make these open separate screens (not external URLs)

### 4. NEW: PrivacyPolicyScreen.tsx

- Clear explanation of what data is collected
- Where it's stored (local vs cloud)
- User rights (access, deletion, export)

### 5. NEW: TermsOfServiceScreen.tsx

- Usage terms
- Intellectual property (Wilhelm/Baynes translation licensing)
- Disclaimer about I Ching interpretations

---

## UI Aesthetics Guidelines

The app has a beautiful contemplative aesthetic. The profile should maintain:

### Color Palette

| Theme | Background | Gold Primary | Text Primary |
|-------|------------|--------------|--------------|
| **Dark** | `#0a0a0f` | `#d4af37` | `#e8e6e3` |
| **Light** | `#faf8f3` (cream) | `#886a00` | `#2a2520` |
| **True Black (OLED)** | `#000000` | `#d4af37` | `#e8e6e3` |

### Gold Spectrum

- `#d4af37` - Main accent (goldPrimary)
- `#e8c547` - Highlights (goldLight)
- `#b8942e` - Secondary accents (goldMuted)
- `rgba(212, 175, 55, 0.1)` - Ethereal glow effects

### Typography

```typescript
fontFamily: {
  serif: Platform.select({ ios: 'New York', android: 'serif' }),
  sans: Platform.select({ ios: 'SF Pro Text', android: 'Roboto' }),
}

fontSize: {
  headlineL: 48,
  headlineM: 32,
  headlineS: 24,
  bodyL: 18,
  bodyM: 16,
  bodyS: 14,
  detailM: 12,
  detailS: 10,
}
```

### Design Patterns

- **Cards**: Subtle surface color, thin borders, medium radius
- **Icons**: Ionicons outline style exclusively
- **Haptics**: On every interaction (selection feedback)
- **Spacing**: Generous, breathing room (16-24-32px rhythm)
- **Accessibility**: Full VoiceOver support

### Card Styling Pattern

```typescript
navCard: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  backgroundColor: theme.colors.surface,
  borderRadius: theme.radius.medium,  // 8px
  padding: theme.spacing.relaxed,      // 24px
  marginBottom: theme.spacing.default, // 16px
  borderWidth: 1,
  borderColor: theme.colors.border,
}
```

---

## Open Questions

### 1. Legal Content

Do you want me to draft the Privacy Policy and Terms of Service content, or will you provide legal text?

### 2. Email Confirmation

Should signed-in users be required to confirm email? (Currently not required - Apple Auth only)

### 3. Cloud Sync Promise

The current sign-in UI promises "cloud sync" but no sync exists. Options:

- **(a)** Remove that promise from the UI until implemented
- **(b)** Implement basic Supabase sync
- **(c)** Keep as-is for now

### 4. Insights Feature Gate

For the Insights (hexagram grid) feature - is gating it behind sign-in acceptable, or should everyone see it?

---

## Current File Locations

| Screen | Current Path |
|--------|--------------|
| ProfileScreen | `src/features/profile/ProfileScreen.tsx` |
| HistoryScreen | `src/features/profile/HistoryScreen.tsx` |
| InsightsScreen | `src/features/profile/InsightsScreen.tsx` |
| SettingsScreen | `src/features/profile/SettingsScreen.tsx` |
| AboutScreen | `src/features/profile/AboutScreen.tsx` |
| SignInScreen | `src/features/auth/SignInScreen.tsx` |
| AuthContext | `src/contexts/AuthContext.tsx` |
| PurchaseContext | `src/contexts/PurchaseContext.tsx` |

---

## Database & Storage Summary

### Local SQLite Database

```sql
CREATE TABLE readings (
  id TEXT PRIMARY KEY,
  timestamp INTEGER NOT NULL,
  hexagram_number INTEGER NOT NULL,
  hexagram_name TEXT NOT NULL,
  hexagram_chinese TEXT NOT NULL,
  lines TEXT NOT NULL,           -- JSON array
  changing_lines TEXT NOT NULL,  -- JSON array
  future_hexagram INTEGER,
  method TEXT NOT NULL,          -- 'coin' | 'yarrow'
  judgment TEXT NOT NULL,
  notes TEXT,
  question TEXT,
  ai_interpretation TEXT
);
```

### AsyncStorage Keys

| Key | Data |
|-----|------|
| `@iching:learning_progress` | Learning progress, streak, flashcards |
| `@iching:user_preferences` | Theme, haptics, default cast method |
| `@iching:onboarding_complete` | Boolean flag |
| `@iching_auth_user` | Authenticated user data |
| `@iching:oracle_usage` | Daily AI usage counter |
| `@iching:history_view_mode` | History screen view preference |

---

## Next Steps

1. ✅ Analysis complete
2. ⏳ Decide on open questions
3. ⏳ Create Privacy Policy & Terms of Service
4. ⏳ Implement Delete Account functionality
5. ⏳ Implement Data Export functionality
6. ⏳ Redesign ProfileScreen with new structure
7. ⏳ Update SettingsScreen with expanded options
8. ⏳ Add legal screens to AboutScreen
