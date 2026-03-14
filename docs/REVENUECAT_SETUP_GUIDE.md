# RevenueCat Setup Guide — I Ching Oracle

> Complete guide for monetizing I Ching Oracle with RevenueCat subscriptions.
> Last updated: March 2026

---

## Table of Contents

1. [Pricing Strategy & Market Research](#1-pricing-strategy--market-research)
2. [App Store Connect IAP Setup](#2-app-store-connect-iap-setup)
3. [RevenueCat Dashboard Setup](#3-revenuecat-dashboard-setup)
4. [EAS Secrets Configuration](#4-eas-secrets-configuration)
5. [Paywall Best Practices](#5-paywall-best-practices)
6. [Revenue Optimization](#6-revenue-optimization)
7. [Code Integration Checklist](#7-code-integration-checklist)

---

## 1. Pricing Strategy & Market Research

### 1.1 Competitor Analysis

| App | Category | Monthly | Annual | Lifetime | Free Trial | Notes |
|-----|----------|---------|--------|----------|------------|-------|
| **Co-Star** | Astrology | $2.99 | $29.99 | -- | None | Social features drive premium. Hyper+ tier at $9.99/mo |
| **CHANI** | Astrology | $12.99 | $59.99 | -- | 7-day free trial | Premium natal charts, transits. Higher perceived value |
| **The Pattern** | Astrology | $4.99 | $19.99 | -- | 3-day trial | Relationship insights are the hook |
| **Labyrinthos** | Tarot | $2.99 | $14.99 | $49.99 | None | Educational content + card collections |
| **Golden Thread Tarot** | Tarot | $2.99 | $19.99 | $39.99 | None | Same publisher as Labyrinthos |
| **Moonly** | Astrology/Moon | $4.99 | $29.99 | $59.99 | 3-day trial | Moon cycles, rituals |
| **Nebula** | Astrology | $9.99 | $49.99 | -- | 3-day trial ($0.99) | Aggressive paywall, live readings |
| **Sanctuary** | Astrology | $4.99 | $24.99 | -- | 7-day trial | Live astrologers |
| **Yijing** | I Ching | $4.99 | -- | $12.99 | None | Minimal features, low engagement |
| **I Ching Oracle (ours)** | I Ching | -- | -- | -- | -- | AI Oracle is the premium hook |

**Key Insight**: I Ching is a niche within the broader spiritual/divination market. Pricing should be competitive with tarot apps (lower tier) rather than premium astrology apps (higher tier), because the daily engagement loop is different — I Ching readings are more intentional and less frequent than checking daily horoscopes.

### 1.2 Recommended Pricing Tiers

#### Option A: Subscription-Only (Recommended to start)

| Tier | Price (US) | Apple Tier | Annual Savings | Notes |
|------|-----------|------------|----------------|-------|
| **Monthly** | $3.99/mo | Tier 4 | -- | Anchor price (most users see this) |
| **Annual** | $19.99/yr | Tier 20 | 58% off monthly (~$1.67/mo) | Default/highlighted option |

#### Option B: Subscription + Lifetime (Add after 3-6 months)

| Tier | Price (US) | Apple Tier | Notes |
|------|-----------|------------|-------|
| **Monthly** | $3.99/mo | Tier 4 | Anchor price |
| **Annual** | $19.99/yr | Tier 20 | Default/highlighted |
| **Lifetime** | $49.99 | Tier 50 | ~2.5x annual. Add only after validating retention |

**Why delay lifetime**: Lifetime purchases cannibalize subscription revenue. Only add once you know your annual retention rate. If 40%+ of annual subscribers renew, lifetime at $49.99 is safe. If retention is lower, drop lifetime to $39.99 or skip it.

### 1.3 Introductory Offer Strategy

**Recommended**: 3-day free trial on the annual plan

| Offer Type | Configuration | Rationale |
|------------|---------------|-----------|
| **Free Trial** | 3 days on Annual plan | Low commitment, high conversion. 3 days is enough to experience 2-3 Oracle readings |
| **Introductory Price** | $9.99 for first year (50% off) | Alternative if trial conversion is low. Test via A/B |
| **No trial on Monthly** | -- | Monthly subscribers have higher intent; trials attract more churn |

**Why 3 days, not 7**: I Ching usage is episodic, not daily. A 3-day trial creates urgency without giving away so much value that users don't convert. Most spiritual app users decide within 2 sessions whether they value the premium features.

### 1.4 Regional Pricing

Apple automatically calculates equalized pricing for all regions when you set the US base price. However, you can override for strategic markets.

**Apple Tier 4 ($3.99 monthly) auto-equalizes to approximately**:

| Region | Monthly | Annual (Tier 20) | Notes |
|--------|---------|-------------------|-------|
| US | $3.99 | $19.99 | Base price |
| EU | EUR 3.99 | EUR 19.99 | Near parity |
| UK | GBP 3.49 | GBP 17.99 | Slightly lower |
| Japan | JPY 600 | JPY 3,000 | Standard tier |
| China | CNY 28 | CNY 148 | Standard tier |
| India | INR 349 | INR 1,799 | Significantly lower (PPP adjusted) |
| Brazil | BRL 21.90 | BRL 109.90 | PPP adjusted |
| Australia | AUD 5.99 | AUD 32.99 | Currency adjusted |

**Recommendation**: Use Apple's automatic equalized pricing for launch. Override only after you have regional conversion data (3+ months).

### 1.5 Price Tier Psychology

- **$3.99/mo** is the sweet spot for niche spiritual apps:
  - Below $5 psychological barrier
  - Above $0.99-$2.99 "commodity" range (signals quality)
  - Matches Labyrinthos/Golden Thread (direct comparables)
  - Lower than Co-Star Hyper+ ($9.99) and CHANI ($12.99) which have broader daily use cases

- **$19.99/yr** highlighted as "Best Value":
  - Round number feels like a "deal"
  - 58% savings vs monthly is compelling
  - $1.67/mo equivalent is below any reasonable threshold
  - Tier 20 is one of Apple's highest-converting tiers for non-gaming apps

---

## 2. App Store Connect IAP Setup

### 2.1 Prerequisites

- Apple Developer account (active, paid)
- App already in App Store Connect (ASC ID: `6759036397`)
- Paid Applications agreement signed in App Store Connect > Agreements, Tax, and Banking
- **Bank account and tax forms** fully completed (IAP won't work without this)

### 2.2 Create Subscription Group

1. Open [App Store Connect](https://appstoreconnect.apple.com)
2. Navigate to **My Apps** > **I Ching Oracle** > **Monetization** > **Subscriptions**
3. Click **Create Subscription Group** (or the "+" button)
4. **Subscription Group Reference Name**: `I Ching Premium`
   - This is internal only, not shown to users
5. Click **Create**

> **Important**: All subscription tiers (monthly, annual) must be in the SAME subscription group. Users can upgrade/downgrade within a group but cannot subscribe to multiple products in the same group. This is exactly what we want.

### 2.3 Create Auto-Renewable Subscriptions

#### Monthly Subscription

1. Inside the `I Ching Premium` group, click **Create Subscription** (the "+" next to subscriptions)
2. Fill in:
   - **Reference Name**: `Premium Monthly`
   - **Product ID**: `com.synchronicity.iching.premium.monthly`
3. Click **Create**
4. Configure the subscription:
   - **Subscription Duration**: 1 Month
   - **Subscription Prices**:
     - Click **Add Subscription Price**
     - Select base country/region: **United States**
     - Select price: **$3.99** (Tier 4)
     - Apple will auto-generate equalized prices for all other regions
     - Review and confirm
   - **App Store Localization** (add at least English):
     - **Subscription Display Name**: `Premium Monthly`
     - **Description**: `Unlimited Oracle interpretations, Yarrow Stalks method, and all premium features. Renews monthly.`
5. Click **Save**

#### Annual Subscription

1. Click **Create Subscription** again in the same group
2. Fill in:
   - **Reference Name**: `Premium Annual`
   - **Product ID**: `com.synchronicity.iching.premium.annual`
3. Click **Create**
4. Configure:
   - **Subscription Duration**: 1 Year
   - **Subscription Prices**:
     - Base: **$19.99** (Tier 20)
     - Auto-equalized for all regions
   - **App Store Localization** (English):
     - **Subscription Display Name**: `Premium Annual`
     - **Description**: `Unlimited Oracle interpretations, Yarrow Stalks method, and all premium features. Best value — save 58%. Renews annually.`
5. Click **Save**

#### Lifetime (Non-Renewing — add later)

When you decide to add this (after 3-6 months of data):

1. Navigate to **Monetization** > **In-App Purchases** (NOT Subscriptions)
2. Click **Create In-App Purchase** (the "+" button)
3. Select **Non-Consumable**
4. Fill in:
   - **Reference Name**: `Premium Lifetime`
   - **Product ID**: `com.synchronicity.iching.premium.lifetime`
5. Configure:
   - **Price**: $49.99 (Tier 50)
   - **Localization**: `Premium Lifetime — Unlock all features forever. One-time purchase, no subscription required.`
6. Click **Save**

### 2.4 Configure Free Trial (Introductory Offer)

1. Go to the **Premium Annual** subscription you just created
2. Scroll to **Subscription Prices** section
3. Click **Create Introductory Offer** (or find it under Introductory Offers)
4. Configure:
   - **Type**: Free Trial
   - **Duration**: 3 Days
   - **Availability**: All territories
5. Click **Save** / **Confirm**

> **Note**: Introductory offers are only available to users who have never subscribed to any product in this subscription group. Apple handles this automatically.

### 2.5 Promotional Offers (for win-back — set up later)

After you have churned subscribers:

1. In the subscription product, scroll to **Promotional Offers**
2. Click **Create Promotional Offer** (the "+" button)
3. Configure:
   - **Reference Name**: `Winback 50% Off Annual`
   - **Promotional Offer Product Code**: `com.synchronicity.iching.winback50`
   - **Type**: Pay Up Front
   - **Duration**: 1 Year
   - **Price**: $9.99 (50% off annual)
4. Click **Save**

> Promotional offers require server-side signature generation. RevenueCat handles this for you.

### 2.6 Generate App-Specific Shared Secret

This is needed for RevenueCat to verify receipts with Apple.

1. In App Store Connect, go to **My Apps** > **I Ching Oracle**
2. Navigate to **General** > **App Information** (from the sidebar)
3. Scroll down to **App-Specific Shared Secret** section
4. Click **Manage** next to App-Specific Shared Secret
5. If no secret exists, click **Generate**
6. **Copy the shared secret** — you'll paste this into RevenueCat dashboard
7. It looks like: `a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4`

> **Security**: This secret is used server-to-server between RevenueCat and Apple. Never put it in client code or EAS secrets. It goes ONLY in the RevenueCat dashboard.

### 2.7 App Store Server Notifications V2 (for RevenueCat)

This allows Apple to proactively notify RevenueCat of subscription events (renewals, cancellations, refunds) in real time.

1. In App Store Connect, go to **General** > **App Information**
2. Scroll to **App Store Server Notifications**
3. For **Production Server URL**, enter:
   ```
   https://api.revenuecat.com/v1/subscribers/apple/asn
   ```
4. For **Sandbox Server URL**, enter:
   ```
   https://api.revenuecat.com/v1/subscribers/apple/asn
   ```
5. Select **Version 2** for both
6. Click **Save**

---

## 3. RevenueCat Dashboard Setup

### 3.1 Create RevenueCat Account & Project

1. Go to [https://app.revenuecat.com](https://app.revenuecat.com)
2. Sign up (free tier supports up to $2,500/mo MTR — more than enough for launch)
3. Click **Create New Project**
4. **Project Name**: `I Ching Oracle`
5. Click **Create Project**

### 3.2 Configure iOS Platform (App)

1. Inside the project, click **Apps** in the left sidebar (under Project Settings)
2. Click **+ New App** (or the "New" button)
3. Select **Apple App Store**
4. Fill in:
   - **App Name**: `I Ching Oracle iOS`
   - **Apple Bundle ID**: `com.synchronicity.iching`
   - **App-Specific Shared Secret**: paste the secret from step 2.6
   - **Apple Server-to-Server Notification URL**: this should auto-populate if you followed step 2.7
5. Click **Save**

### 3.3 Get Your API Key

1. After creating the app, you'll see the **Public API Key** displayed
2. It starts with `appl_` (Apple platform key)
3. **Copy this key** — this is your `EXPO_PUBLIC_REVENUECAT_API_KEY_IOS`
4. Example format: `appl_AbCdEfGhIjKlMnOpQrStUv`

### 3.4 Configure Products

1. Go to **Products** in the left sidebar (under Product Catalog)
2. Click **+ New Product** (or "New")
3. Add each product:

| Product Identifier | App Store Product ID |
|---|---|
| `premium_monthly` | `com.synchronicity.iching.premium.monthly` |
| `premium_annual` | `com.synchronicity.iching.premium.annual` |

> The "Product Identifier" is RevenueCat's internal ID. The "App Store Product ID" must exactly match what you created in App Store Connect.

4. For each product, select the app (`I Ching Oracle iOS`) and enter the corresponding App Store product ID
5. Click **Save** for each

### 3.5 Configure Entitlements

1. Go to **Entitlements** in the left sidebar (under Product Catalog)
2. Click **+ New Entitlement** (or "New")
3. **Identifier**: `premium`  (must match `PREMIUM_ENTITLEMENT_ID` in PurchaseContext.tsx)
4. **Description**: `Full access to all premium features`
5. Click **Save**
6. Now **attach products** to this entitlement:
   - Click on the `premium` entitlement
   - Click **Attach** (or "Attach Products")
   - Select `premium_monthly` — click **Add**
   - Select `premium_annual` — click **Add**
   - (Later, also attach `premium_lifetime` when you add it)

> **Important**: Both monthly and annual subscriptions grant the SAME `premium` entitlement. The code in PurchaseContext.tsx checks `customerInfo.entitlements.active['premium']` — this is correct.

### 3.6 Configure Offerings

Offerings are what users actually see. They let you A/B test different packages.

1. Go to **Offerings** in the left sidebar (under Product Catalog)
2. A **default** offering should already exist. Click on it.
3. If not, click **+ New Offering**:
   - **Identifier**: `default`
   - **Description**: `Standard offering with monthly and annual plans`
4. Inside the offering, create **packages**:

| Package | Identifier | Product |
|---------|------------|---------|
| Monthly | `$rc_monthly` | `premium_monthly` |
| Annual | `$rc_annual` | `premium_annual` |

> Use RevenueCat's predefined package identifiers (`$rc_monthly`, `$rc_annual`, `$rc_lifetime`) — they map to `MONTHLY`, `ANNUAL`, `LIFETIME` package types in the SDK, which makes display logic cleaner.

5. Click **Save** for each package

### 3.7 Set Up the Current Offering

1. In the **Offerings** section, make sure the `default` offering is marked as **Current**
2. The "Current" offering is what `Purchases.getOfferings().current` returns in your code
3. If it's not current, click the three-dot menu on the offering and select **Make Current**

### 3.8 Configure Webhooks (for analytics & server-side events)

#### RevenueCat Charts (built-in)
RevenueCat provides built-in analytics at no extra cost:
- MRR, revenue, subscriber counts, trial conversions
- Cohort analysis, churn rate
- Available in Dashboard > **Charts**
- No additional setup required

#### Optional: Webhook to your server

If you want real-time subscription events sent to your Supabase Edge Function:

1. Go to **Integrations** in the left sidebar
2. Click **Webhooks** (under Integrations)
3. Click **+ New Webhook**
4. Configure:
   - **URL**: `https://mewlbpcrjqduqdkajwla.supabase.co/functions/v1/revenuecat-webhook`
   - **Authorization Header**: a secret you define (e.g., `Bearer your-webhook-secret`)
   - **Events**: Select all (or at minimum: `INITIAL_PURCHASE`, `RENEWAL`, `CANCELLATION`, `EXPIRATION`, `BILLING_ISSUE`)
5. Click **Save**

> You'd need to create a `revenuecat-webhook` Supabase Edge Function to handle these events. This is optional for launch — RevenueCat's built-in charts are sufficient initially.

### 3.9 Enable Customer Center (Optional but recommended)

RevenueCat's Customer Center provides a pre-built subscription management UI.

1. Go to **Customer Center** in the left sidebar
2. Enable it
3. Configure appearance to match your app's dark theme
4. This gives users a way to manage their subscription without leaving the app

---

## 4. EAS Secrets Configuration

### 4.1 Required Environment Variables

| Variable | Value | Where Used |
|----------|-------|------------|
| `EXPO_PUBLIC_REVENUECAT_API_KEY_IOS` | `appl_YourKeyHere` | PurchaseContext.tsx (line 16) |

> Only ONE secret is needed for launch. The Android key (`EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID`) can wait until you ship on Android.

### 4.2 Set EAS Secrets

```bash
# Set the RevenueCat iOS API key
eas secret:create --scope project --name EXPO_PUBLIC_REVENUECAT_API_KEY_IOS --value "appl_YourActualKeyFromRevenueCat" --type string

# Verify it was set
eas secret:list
```

### 4.3 Why EXPO_PUBLIC_ Prefix

The `EXPO_PUBLIC_` prefix makes the variable available at build time in JavaScript via `process.env.EXPO_PUBLIC_*`. This is required because RevenueCat's SDK is initialized on the client side. The API key is a **public** key — it's safe to include in client code (unlike your Supabase service role key or shared secret).

### 4.4 Local Development

For local development with `expo-dev-client`, create a `.env` file (already in `.gitignore`):

```env
EXPO_PUBLIC_REVENUECAT_API_KEY_IOS=appl_YourKeyHere
```

Or set it in your shell before running:

```bash
EXPO_PUBLIC_REVENUECAT_API_KEY_IOS=appl_YourKeyHere npx expo start --dev-client
```

### 4.5 Testing IAP in Development

In-app purchases require:
1. A **development build** on a physical device (not simulator)
2. A **Sandbox Apple ID** for testing (create in App Store Connect > Users and Access > Sandbox)
3. Sign into the sandbox account on your device: Settings > App Store > Sandbox Account
4. The `expo-dev-client` build (`eas build --profile development-device`) supports IAP testing

```bash
# Build for physical device with dev client
eas build --profile development-device --platform ios

# Or for TestFlight testing
eas build --profile production --platform ios
eas submit --platform ios
```

---

## 5. Paywall Best Practices

### 5.1 Optimal Trigger Points (when to show the paywall)

For I Ching Oracle specifically, based on the current feature gating:

| Trigger | Type | Priority | Rationale |
|---------|------|----------|-----------|
| Oracle limit reached (3rd attempt) | **Hard gate** | CRITICAL | User has experienced value twice, now feels the limit. Current: 2/day limit |
| After first Oracle reading | **Soft prompt** | HIGH | Show "Loved this? Unlock unlimited" banner, dismissible |
| Yarrow Stalks method tap | **Hard gate** | HIGH | Premium-only feature, clear value prop |
| Settings > Premium section | **User-initiated** | MEDIUM | Always accessible, never pushy |
| After 7th total reading (any type) | **Soft prompt** | MEDIUM | Engaged user, invested in the app |
| Advanced Insights tap | **Hard gate** | MEDIUM | Feature discovery moment |

**Rules**:
- NEVER show the paywall on first app launch
- NEVER show it before the user has completed at least one reading
- NEVER interrupt a reading in progress
- Maximum 1 soft prompt per session
- Respect the dismiss — don't re-show a dismissed soft prompt in the same session

### 5.2 Paywall Design Patterns

Your current `PremiumScreen.tsx` is a good foundation. Recommendations for optimization:

#### A. Multi-option pricing display (highest converting pattern)

```
+------------------------------------------+
|  [Most Popular badge]                     |
|  Annual — $19.99/year                     |
|  $1.67/mo · Save 58%                     |
|  3-day free trial                         |
|  [================SELECTED===============]|
+------------------------------------------+
|  Monthly — $3.99/month                    |
|  [      ]                                 |
+------------------------------------------+
```

**Key elements**:
- Annual plan pre-selected (default)
- "Most Popular" or "Best Value" badge on annual
- Show monthly equivalent price ($1.67/mo)
- Show percentage savings (58%)
- Free trial only on annual (creates asymmetric incentive)
- Monthly shown but not highlighted (serves as price anchor)

#### B. Feature comparison layout

Instead of just listing features with checkmarks, show what free users are missing:

```
Feature          | Free      | Premium
-----------------+-----------+----------
Oracle/day       | 2         | Unlimited
Reading history  | Last 10   | Unlimited
Casting method   | Coins     | Coins + Yarrow
Insights         | Basic     | Advanced AI
Themes           | Default   | All themes
```

#### C. Social proof (add after you have users)

- "Join X practitioners who've unlocked their practice"
- Average rating badge
- Testimonial quotes (if you collect them)

### 5.3 A/B Testing Strategy

RevenueCat supports A/B testing via multiple offerings (called "Experiments").

**Phase 1 (Launch — Months 1-2)**: No A/B test. Use the default offering. Gather baseline data.

**Phase 2 (Months 3-4)**: Test pricing:
- **Control**: $3.99/mo, $19.99/yr
- **Variant A**: $4.99/mo, $24.99/yr (higher price, same ratio)
- **Variant B**: $2.99/mo, $14.99/yr (lower price, test volume vs. ARPU)

**Phase 3 (Months 5+)**: Test trial length:
- **Control**: 3-day free trial on annual
- **Variant**: 7-day free trial on annual
- **Variant**: No trial, $9.99 first year introductory price

**How to set up in RevenueCat**:
1. Create additional offerings (e.g., `higher_price`, `lower_price`)
2. Go to **Experiments** in the sidebar
3. Create an experiment, select control and variant offerings
4. Set traffic allocation (50/50 recommended for statistical significance)
5. Run for minimum 2 weeks or 1,000 users per variant

### 5.4 Soft vs Hard Paywall Strategy

| Feature | Gate Type | Rationale |
|---------|-----------|-----------|
| Oracle interpretations | **Metered** (2 free/day) | Let users experience value, then gate |
| Reading history | **Soft** (last 10 free, all premium) | Don't delete data, just hide older ones |
| Yarrow Stalks method | **Hard** | Clear premium-only, no free taste needed |
| Advanced Insights | **Hard** | Premium analytical features |
| Custom Themes | **Hard** | Cosmetic, clear premium perk |
| Basic casting (3 coins) | **Free forever** | Core app value must remain free |
| Hexagram encyclopedia | **Free forever** | Educational content drives engagement |
| Widget | **Free** | Drives engagement, indirectly drives premium |

---

## 6. Revenue Optimization

### 6.1 Reducing Churn

#### Pre-cancellation strategies

1. **Cancellation survey**: When users go to cancel via Customer Center, show a survey:
   - "Too expensive" → Offer promotional pricing
   - "Don't use enough" → Show usage stats, upcoming features
   - "Found alternative" → Offer feedback channel
   - "Technical issues" → Route to support

2. **Engagement nudges**: Push notifications (if user opts in):
   - "Your daily oracle awaits" (daily, morning)
   - Weekly hexagram patterns summary
   - New moon / full moon reading reminders (spiritual calendar alignment)

3. **Content drip**: Release new premium features periodically to renew perceived value:
   - Month 2: Journaling for readings
   - Month 4: Hexagram relationship maps
   - Month 6: Seasonal reading rituals

#### Billing retry (Apple handles this)

Apple's billing retry logic automatically retries failed payments for up to 60 days. No configuration needed from you, but you should:

1. In RevenueCat, check **Grace Period** settings (see 6.3)
2. Monitor `BILLING_ISSUE` events in Charts

### 6.2 Win-Back Campaigns

For users whose subscriptions have expired:

1. **Timing**: Send offers 3 days, 14 days, and 30 days after expiration
2. **Offers** (via Apple Promotional Offers, signed by RevenueCat):
   - 3 days: "Come back — 50% off your next year" ($9.99 for annual)
   - 14 days: "We miss you — try 1 month free"
   - 30 days: "Special offer: 60% off annual subscription"
3. **Implementation**: Use RevenueCat's Promotional Offers API:
   ```typescript
   // Server-side: RevenueCat generates the signature
   // Client-side:
   const promoOffer = await Purchases.getPromotionalOffer(
     product,
     discount
   );
   await Purchases.purchasePackage(pkg, { promotionalOffer: promoOffer });
   ```

4. **Apple Offer Codes** (alternative, no code needed):
   - Create in App Store Connect > Subscriptions > Offer Codes
   - Generate one-time-use codes
   - Distribute via email or in-app messaging
   - Users redeem directly through Apple

### 6.3 Grace Period Settings

Grace periods keep premium features active during billing retry:

1. **App Store Connect**:
   - Go to **Subscriptions** > **I Ching Premium** group
   - Under **Billing Grace Period**, enable it
   - Set to **16 days** (Apple's recommended default for monthly, auto-set for annual)
2. **RevenueCat**:
   - Grace period detection is automatic
   - `customerInfo.entitlements.active['premium']` will remain truthy during grace period
   - No code changes needed — your PurchaseContext.tsx already handles this correctly

### 6.4 Subscription Management Best Practices

1. **Make cancellation easy** (Apple requires this, and it reduces support burden):
   - Add a "Manage Subscription" link that opens Apple's subscription management:
     ```typescript
     import { Linking } from 'react-native';

     const openSubscriptionManagement = () => {
       Linking.openURL('https://apps.apple.com/account/subscriptions');
     };
     ```
   - Or use RevenueCat's Customer Center (configured in 3.9)

2. **Show subscription status** in the app:
   - Current plan (monthly/annual)
   - Next renewal date
   - Access this from `customerInfo`:
     ```typescript
     const entitlement = customerInfo?.entitlements.active['premium'];
     const expiresDate = entitlement?.expirationDate;
     const willRenew = entitlement?.willRenew;
     ```

3. **Upgrade/downgrade handling**:
   - RevenueCat handles this automatically
   - Monthly → Annual: Immediate upgrade, prorated
   - Annual → Monthly: Downgrade at end of current period
   - Both are handled by Apple's subscription management — no custom code needed

### 6.5 Key Metrics to Track

| Metric | Target | Where to Find |
|--------|--------|---------------|
| Trial-to-paid conversion | 40-60% | RevenueCat Charts > Conversion |
| Monthly churn rate | < 8% | RevenueCat Charts > Churn |
| Annual churn rate | < 20% | RevenueCat Charts > Churn |
| MRR | Growth trajectory | RevenueCat Charts > Revenue |
| ARPU (avg revenue per user) | > $0.50 | RevenueCat Charts > Revenue |
| Paywall conversion rate | 5-15% | Custom event tracking |
| Time to first purchase | < 7 days | RevenueCat Charts > Conversion |

---

## 7. Code Integration Checklist

Your existing code is well-structured. Here's what's already done and what needs attention:

### Already Implemented (no changes needed)

- [x] `PurchaseContext.tsx` — RevenueCat initialization, purchase flow, restore
- [x] `PremiumScreen.tsx` — Paywall UI with feature list
- [x] `useOracleUsage.ts` — Daily free limit (2/day) with premium bypass
- [x] `react-native-purchases` v9.6.9 in package.json
- [x] Demo mode when API key is not set (graceful fallback)
- [x] Customer info listener for real-time status updates

### Needs Attention Before Launch

- [ ] **Update PremiumScreen.tsx** to show multiple pricing options (monthly + annual)
  - Currently only shows `packages[0]` — should display all packages with selection UI
  - Add trial badge for annual plan
  - Pre-select annual plan

- [ ] **Add subscription legal text** — Apple requires specific disclosure:
  ```
  Payment will be charged to your Apple ID account at confirmation of purchase.
  Subscription automatically renews unless canceled at least 24 hours before
  the end of the current period. Your account will be charged for renewal within
  24 hours prior to the end of the current period. You can manage and cancel your
  subscriptions by going to your account settings on the App Store after purchase.
  ```
  (Partially there already — verify it matches Apple's latest requirements)

- [ ] **Add Privacy Policy and Terms of Service links** on the paywall
  - Apple Review requires these to be visible on the purchase screen

- [ ] **Set EAS Secret**: `EXPO_PUBLIC_REVENUECAT_API_KEY_IOS`

- [ ] **Test sandbox purchases** on physical device before submitting

### Product IDs Summary

| Where | Identifier |
|-------|------------|
| App Store Connect — Subscription Group | `I Ching Premium` |
| App Store Connect — Monthly Product ID | `com.synchronicity.iching.premium.monthly` |
| App Store Connect — Annual Product ID | `com.synchronicity.iching.premium.annual` |
| App Store Connect — Lifetime Product ID | `com.synchronicity.iching.premium.lifetime` |
| RevenueCat — Entitlement | `premium` |
| RevenueCat — Offering | `default` |
| RevenueCat — Monthly Package | `$rc_monthly` |
| RevenueCat — Annual Package | `$rc_annual` |
| RevenueCat — Lifetime Package | `$rc_lifetime` |
| EAS Secret | `EXPO_PUBLIC_REVENUECAT_API_KEY_IOS` |
| Code constant | `PREMIUM_ENTITLEMENT_ID = 'premium'` |

### Execution Order

1. **App Store Connect**: Create subscription group, products, shared secret, server notifications (Section 2)
2. **RevenueCat Dashboard**: Create project, app, products, entitlements, offerings (Section 3)
3. **EAS Secrets**: Set the API key (Section 4)
4. **Code Updates**: Update PremiumScreen.tsx for multi-option display (Section 7)
5. **Build & Test**: `eas build --profile development-device`, test with sandbox account
6. **Production Build**: `eas build --profile production` (this also fixes WidgetReload autolinking)
7. **Submit**: `eas submit --platform ios`

---

## Appendix A: RevenueCat Free Tier Limits

RevenueCat's free plan (as of 2025-2026):
- Up to **$2,500/month** in tracked revenue (MTR)
- Unlimited API calls
- Charts and analytics included
- Experiments (A/B testing) included
- Customer Center included
- Webhooks included
- No credit card required

You will not need to upgrade until your app generates $2,500+/month in subscription revenue.

## Appendix B: Sandbox Testing Checklist

1. Create a Sandbox Apple ID in App Store Connect > Users and Access > Sandbox Testers
2. On your test device, sign out of App Store, sign in with sandbox account
3. Build with `eas build --profile development-device --platform ios`
4. Install on device
5. Verify:
   - [ ] Paywall loads with correct prices
   - [ ] Free trial badge shows on annual plan
   - [ ] Monthly purchase completes
   - [ ] Annual purchase with trial completes
   - [ ] Premium features unlock after purchase
   - [ ] Oracle usage limit is bypassed
   - [ ] Restore purchases works
   - [ ] Subscription status shows correctly
   - [ ] App works correctly when subscription expires (sandbox accelerated: 1 month = 5 minutes)

## Appendix C: Apple Review Submission Notes

When submitting for review with IAP:

1. **Review Information** in App Store Connect:
   - Provide sandbox test account credentials
   - In "Notes for Reviewer", explain:
     ```
     This app offers auto-renewable subscriptions for premium features.

     Premium Monthly ($3.99/mo): Unlimited Oracle AI interpretations,
     Yarrow Stalks casting method, advanced insights, and custom themes.

     Premium Annual ($19.99/yr): Same features, 58% savings.
     Includes 3-day free trial.

     Free users can cast I Ching readings and access the hexagram
     encyclopedia. Oracle AI interpretations are limited to 2 per day.

     To test premium features:
     1. Open the app
     2. Tap Profile > Premium
     3. Purchase using the sandbox account provided
     ```

2. **Subscription metadata** must include:
   - Clear description of what premium unlocks
   - Pricing in the subscription description
   - Link to Terms of Service
   - Link to Privacy Policy

3. **Common rejection reasons** for IAP:
   - Missing "Restore Purchases" button (you have this -- good)
   - Missing subscription terms text (partially there -- verify)
   - Missing Privacy Policy link on paywall
   - Missing Terms of Service link on paywall
   - Subscription description doesn't match app functionality
