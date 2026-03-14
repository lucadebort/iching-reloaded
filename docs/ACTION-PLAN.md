# I Ching Oracle — Action Plan Strategico

> Generato: 2026-03-04
> Obiettivo: da beta TestFlight a $5-10K/mese in 12-18 mesi
> Stato attuale: v1.0.0-beta.30, build passing, 0 revenue

---

## La Strategia in Una Frase

**Lanciare veloce in inglese, monetizzare subito, aggiungere il daily loop, poi conquistare il mercato tedesco con il testo originale Wilhelm.**

---

## FASE 0 — LAUNCH BLOCKERS (1 settimana)

> Senza queste cose non si lancia. Punto.

### 0.1 RevenueCat — Monetizzazione Attiva
- [ ] Creare progetto RevenueCat dashboard
- [ ] App Store Connect: creare subscription group "I Ching Premium"
  - `com.synchronicity.iching.premium.monthly` → $3.99/mese
  - `com.synchronicity.iching.premium.annual` → $19.99/anno (3-day free trial)
- [ ] App Store Connect: generare Shared Secret, configurare Server Notifications V2
- [ ] RevenueCat: entitlement `premium`, offering `default`, packages monthly + annual
- [ ] EAS Secret: `eas secret:create --scope project --name EXPO_PUBLIC_REVENUECAT_API_KEY_IOS --value "appl_..."`
- [ ] Aggiornare PremiumScreen.tsx: mostrare ENTRAMBI i piani (annual preselezionato con "Best Value")
- [ ] Test sandbox purchase flow end-to-end

**Effort: 4-6 ore** | **Impatto: ∞ (senza questo, revenue = $0)**

### 0.2 App Store Metadata
- [ ] Title: `I Ching Oracle — AI Wisdom`
- [ ] Subtitle: `Hexagram Reading & Journal`
- [ ] Keywords (100 chars): `divination,book of changes,changing lines,yijing,fortune,wisdom,journal,learning,widget,meditation`
- [ ] Description: scrivere (focus su AI + Wilhelm + Learning + Widget)
- [ ] Category: Lifestyle (primaria), Reference (secondaria)
- [ ] 6 screenshot per iPhone 15 Pro (casting, AI oracle, browse, learning, widget, profile)
- [ ] App Preview video 15-30s (casting animation → AI response → widget)
- [ ] Privacy Nutrition Labels: verificare accuratezza

**Effort: 1 giorno** | **Impatto: conversione organica**

### 0.3 App Store Review Prompt
- [ ] Installare `expo-store-review`
- [ ] Trigger: dopo la 5a lettura completata (utente engaged, non troppo presto)
- [ ] Usare `StoreReview.requestReview()` — max 3 volte/anno (Apple limit)

**Effort: 1 ora** | **Impatto: rating/reviews = social proof = download**

### 0.4 Analytics Minimo
- [ ] Installare PostHog (o Mixpanel free tier)
- [ ] Tracciare: app_open, reading_cast, oracle_requested, oracle_limit_hit, premium_shown, premium_purchased, premium_restored
- [ ] Tracciare: onboarding_complete, learning_gate_started, learning_gate_completed

**Effort: 4-6 ore** | **Impatto: senza dati, voli alla cieca**

---

## FASE 1 — LAUNCH + DAILY LOOP (settimane 2-3)

> Lanciare e creare il motivo per tornare ogni giorno.

### 1.1 Production Build & Submit
- [ ] `npx expo prebuild -p ios --clean` (risolve anche WidgetReload autolinking)
- [ ] `eas build -p ios --profile production`
- [ ] `eas submit -p ios`
- [ ] Submit Featuring Nomination su App Store Connect (stesso giorno)

### 1.2 Daily Hexagram + Push Notifications
- [ ] Installare `expo-notifications`
- [ ] Implementare DailyHexagramScreen.tsx (esagramma del giorno basato su data seed)
- [ ] Push notification mattutina: "Your daily hexagram awaits" (schedulata locale, no backend)
- [ ] Mostrare Daily Hexagram come card nella Cast screen (sopra "Consult the Oracle")
- [ ] Widget: aggiornare con daily hexagram se l'utente non ha cast quel giorno

**Effort: 2-3 giorni** | **Impatto: CRITICO — crea retention. Co-Star fa $500K/mese con questo loop.**

### 1.3 Sharing con Immagine
- [ ] Installare `react-native-view-shot`
- [ ] Generare card immagine: sfondo OLED + esagramma + nome + mantra + branding
- [ ] Share to Instagram Stories (aspect ratio 9:16)
- [ ] Share generico (WhatsApp, Messages, etc.)

**Effort: 1-2 giorni** | **Impatto: viralità organica gratuita**

---

## FASE 2 — CONTENT MARKETING (settimane 3-8)

> Zero budget. Solo tempo e autenticità.

### 2.1 Reddit (iniziare SUBITO, anche prima del lancio)
- [ ] Settimana 1-2: solo commenti su r/iching e r/jung (aiuta 10+ persone)
- [ ] Settimana 3-4: primo post educativo su r/iching
- [ ] Settimana 5-8: costruisci autorità, poi soft launch
- [ ] Settimana 9-12: post di lancio su r/iching, r/iOSapps, r/jung
- Vedi calendario completo in [content-marketing-plan.md](content-marketing-plan.md)

### 2.2 TikTok/Reels (iniziare dalla settimana 3)
- [ ] Registrare 5 video delle animazioni OLED (screen recording iPhone)
- [ ] Postare 4-5x/settimana su TikTok, 3x su Instagram Reels
- [ ] Content: 40% estetica/ASMR, 30% educazione, 20% storie, 10% behind-the-scenes
- [ ] Hashtag: #iching #synchronicity #spiritualtiktok #oleddesign

### 2.3 Blog SEO (dalla settimana 4)
- [ ] Aggiungere /blog a web/ (anche HTML statico, non serve framework)
- [ ] Articolo 1: "What Is the I Ching? Complete Beginner's Guide"
- [ ] Articolo 2: "How to Consult the I Ching: Coins, Yarrow, Digital"
- [ ] 1 articolo ogni 2 settimane per 6 mesi (12 totali)
- Vedi lista completa in [content-marketing-plan.md](content-marketing-plan.md)

---

## FASE 3 — TEDESCO: IL COLPO DA MAESTRO (settimane 6-12)

> Blue ocean totale. Il testo originale Wilhelm (1924) è di dominio pubblico.

### 3.1 Framework i18n (1 volta, settimana 6-7)
- [ ] Installare `i18next` + `react-i18next`
- [ ] Configurare con `expo-localization` (già installata)
- [ ] Estrarre tutte le stringhe hardcoded in `src/i18n/locales/en/common.json`
- [ ] Ristrutturare hexagram-data.ts per supporto multi-locale
- [ ] Aggiungere locale all'Oracle API request
- [ ] Language selector in Settings

**Effort: 50-75 ore** | Costo: $0

### 3.2 Contenuto Tedesco (settimana 8-10)
- [ ] Recuperare testo originale Wilhelm 1924 (dominio pubblico, digitalizzare da scansioni)
- [ ] AI-tradurre stringhe UI (Claude) + revisione madrelingua tedesco
- [ ] Metadata App Store tedesco (titolo, sottotitolo, keywords, descrizione)
- [ ] Test con 3-5 beta tester tedeschi (reclutare su Reddit r/iging)

**Effort: 40-70 ore** | Costo: EUR 800-1,500

### 3.3 Lancio DACH (settimana 11-12)
- [ ] Abilitare localizzazione tedesca su App Store Connect
- [ ] ASO tedesco: Title "I Ging Orakel — KI Weisheit", Keywords "I Ging,Buch der Wandlungen,Orakel,Richard Wilhelm,Hexagramm,Weissagung"
- [ ] Submit Featuring Nomination per mercato DACH
- [ ] Marketing headline: "Das Original I Ging nach Richard Wilhelm — Erstmals als App"

**Revenue atteso DACH anno 1: EUR 6,000-30,000**

---

## FASE 4 — APPLE FEATURE PUSH (settimane 10-14)

> Massimizzare le probabilità di essere featured.

### 4.1 App Intents / Siri (settimana 10)
- [ ] Implementare App Intents: "Cast a reading", "Show my daily hexagram"
- [ ] Spotlight integration: indicizzare letture e esagrammi
- [ ] Questo è il singolo feature più impattante per Apple (legato ad Apple Intelligence)

**Effort: 2-3 giorni**

### 4.2 In-App Events (settimana 11)
- [ ] Creare primo In-App Event su App Store Connect
- [ ] Legarlo alla prossima festività culturale rilevante
- [ ] Preparare artwork 1920x1080 + 1080x1920

### 4.3 Featuring Nomination Stagionale
- [ ] Calendario nominazioni (vedi [apple-feature-strategy.md](apple-feature-strategy.md)):
  - Novembre → Chinese New Year (Feb)
  - Febbraio → Mental Health Month (Mag)
  - Luglio → iOS launch (Set)

---

## FASE 5 — GROWTH & OPTIMIZATION (mese 3-6)

### 5.1 Product Hunt Launch (mese 3)
- [ ] Preparare: tagline, video, screenshot, first-voter list (20 persone)
- [ ] Lanciare martedì o mercoledì, 12:01 AM PST
- [ ] Rispondere a OGNI commento in giornata

### 5.2 Press Outreach (mese 3-4)
- [ ] Press kit su ichingoracle.app/press
- [ ] Pitch a: 9to5Mac, MacStories, Beautiful Pixels
- [ ] Angolo: "AI meets ancient wisdom — solo dev story"

### 5.3 A/B Test Pricing (mese 4)
- [ ] Testare $4.99/mese vs $3.99/mese
- [ ] Testare $24.99/anno vs $19.99/anno
- [ ] Testare 3-day trial vs 7-day trial
- [ ] Decidere se aggiungere Lifetime $49.99

### 5.4 Learning System Completo (mese 4-5)
- [ ] Completare Gate II-V (framework già pronto)
- [ ] Gate dietro paywall (Gate I free, II-V premium)
- [ ] Questo aggiunge valore percepito al premium senza costo API

---

## TIMELINE VISUALE

```
Settimana:  1    2    3    4    5    6    7    8    9   10   11   12   13-16  17-24

FASE 0:    [RevenueCat + Metadata + Analytics]
            ████████

FASE 1:         [Build + Submit]  [Daily Hexagram + Push + Sharing]
                 ███               ██████████

FASE 2:    [Reddit comments...]   [TikTok]     [Blog SEO ongoing...]
            ░░░░░░░░░░░░░░░░░░░░   ████████     ░░░░░░░░░░░░░░░░░░░░░

FASE 3:                                    [i18n Framework]  [Tedesco]  [Lancio DE]
                                            ██████████████    ████████    ████

FASE 4:                                                      [Siri] [Events] [Nomination]
                                                               ████   ████     ████

FASE 5:                                                                       [PH + Press]
                                                                               ████████████
```

---

## METRICHE DI SUCCESSO

| Mese | Download | Subscriber | MRR | Milestone |
|------|----------|-----------|-----|-----------|
| 1 | 500-1,000 | 10-30 | $50-120 | App live, prima revenue |
| 3 | 2,000-5,000 | 60-150 | $300-750 | Content marketing traction |
| 6 | 5,000-15,000 | 200-500 | $1,000-2,500 | Tedesco live, Apple nomination |
| 12 | 15,000-40,000 | 500-1,500 | $2,500-7,500 | Product Hunt done, press |
| 18 | 30,000-80,000 | 1,000-3,000 | $5,000-15,000 | Target raggiunto |

---

## COSTI OPERATIVI

| Voce | Costo/Mese | Note |
|------|-----------|------|
| Apple Developer | $8.25 ($99/anno) | Obbligatorio |
| Supabase | $0-25 | Free tier probabilmente sufficiente anno 1 |
| Claude API (Oracle) | $5-50 | ~$0.02-0.05 per interpretazione |
| PostHog/Analytics | $0 | Free tier |
| Vercel (web) | $0 | Free tier |
| Traduzione tedesca | ~$100/mese (ammortizzato) | Una tantum EUR 800-1,500 |
| **Totale** | **$15-85/mese** | Margini >90% |

---

## LA PRIMA COSA DA FARE DOMANI

1. **Creare il progetto RevenueCat** (30 minuti)
2. **Creare i prodotti IAP in App Store Connect** (30 minuti)
3. **Collegare RevenueCat ↔ App Store Connect** (15 minuti)
4. **Settare EAS Secret** (5 minuti)
5. **Testare in sandbox** (30 minuti)

Revenue = $0 finché RevenueCat non è attivo. Tutto il resto può aspettare.
