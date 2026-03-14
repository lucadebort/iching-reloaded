# Piano di Migrazione Schermate — I Ching Oracle

## Contesto

L'app ha 5 tab (Cast, Journal, Browse, Learn, Community), ~50 schermate, e diverse analisi che evidenziano problemi: il tab Collective ha dati finti, ci sono schermate legacy duplicate, codice morto, e la navigazione a 5 tab include features secondarie (Friends) che diluiscono il focus. L'obiettivo e' arrivare al lancio App Store con un'app pulita, onesta, e focalizzata.

### Decisioni prese
- **Community tab**: eliminato come tab
- **Friends**: tab orizzontale dentro Profile, allo stesso livello di You e Settings
- **Contenuti Profile→Journey**: migrano nel Journal tab (stats, Hexagram Insights)
- **About**: assorbe in Settings
- **Codice Collective**: archiviato (non cancellato), reference per futuro Cosmic Calendar
- **Onboarding**: resta com'e' per ora, migliora post-lancio
- **Cleanup**: tutto subito, prima del lancio

---

## Fase 0: Cleanup codice morto (1 giorno) — COMPLETATA (v1.0.0-beta.33)

### 0.1 Rimuovi `ComingSoonScreen.tsx` [S]
- **File**: `src/features/learning/ComingSoonScreen.tsx`
- Non importato da nessun file. Cancellare.

### 0.2 Rimuovi 3 schermate legacy Learning [S]
Schermate superate dal sistema dei Gates:
- `src/features/learning/screens/InitiationScreen.tsx`
- `src/features/learning/screens/YinYangScreen.tsx` (sostituita da Gate I → YinYangLessonScreen)
- `src/features/learning/screens/HistoryScreen.tsx` (sostituita da Gate V → TimelineScreen)

In `App.tsx` rimuovere:
- Import linee 35-37 (InitiationScreen, YinYangScreen, LearnHistoryScreen)
- Route `Initiation` (linee 411-415)
- Route `YinYang` (linee 418-422) — la learning version, NON `GateYinYang`
- Route `LearnHistory` (linee 425-430)

In `src/types/navigation.ts` rimuovere le entry legacy corrispondenti.

### 0.3 Rimuovi route duplicate [S]
`GateTrigramsScreen` naviga a `'Combinator'` (linea 52), ma esiste gia' `'HexagramCombinator'` che punta allo stesso componente.

1. In `src/features/learning/gates/GateTrigramsScreen.tsx` linea 52: cambiare `'Combinator'` → `'HexagramCombinator'`
2. In `App.tsx` rimuovere:
   - Route `Trigrams` (linee 431-437) — alias di `TrigramIntroduction`, non usata
   - Route `Combinator` (linee 438-444) — alias di `HexagramCombinator`, ora fixata

In `src/types/navigation.ts` rimuovere `Trigrams` e `Combinator` dalla nav params.

**Verifica**: nessun file naviga a `'Initiation'`, `'YinYang'` (learning), `'LearnHistory'`, `'Trigrams'`. Solo `InitiationScreen` stesso naviga a `'YinYang'` (e viene cancellato). `'Combinator'` usato solo da GateTrigramsScreen (fixato sopra).

---

## Fase 1: Ristrutturazione (2-3 giorni)

### 1.1 Tab 5→4 e redistribuzione contenuti [L]

**Nuovo layout tab in basso**: `Oracle → Journal → I Ching → Learn`

**Redistribuzione contenuti:**

```
PRIMA (5 tab + Profile modale)          DOPO (4 tab + Profile modale)
─────────────────────────────────        ─────────────────────────────────
Tab: Cast                                Tab: Oracle (invariato)
Tab: Journal (solo readings list)        Tab: Journal (arricchito)
                                           + Stats card (da Profile→Journey)
                                           + Hexagram Insights (da Profile→Journey)
                                           + Readings list (gia' presente)
Tab: Browse                              Tab: I Ching (invariato)
Tab: Learn                               Tab: Learn (invariato)
Tab: Community                           RIMOSSO
  └─ Soul Friends sub-tab                  → Profile tab "Friends"
  └─ Collective sub-tab                    → Archiviato

Profile (modale, 3 tab):                Profile (modale, 3 tab):
  Tab "Your Journey"                       Tab "You"
    - Stats card                    →        - Account (da Settings)
    - Hexagram Insights             →        - I Ching Premium (da Settings)
    - Recent Readings               →
  Tab "Settings"                           Tab "Friends"
    - Account                       →        - Soul Friends UI (da Community)
    - Premium                       →        - Search, richieste, lista
    - Appearance, Prefs, Sync       →
    - Data & Privacy                →
  Tab "About"                              Tab "Settings"
    - Jung quote                    →        - Appearance, Prefs, Sync (da Settings)
    - Philosophy, Translation...    →        - Data & Privacy (da Settings)
    - Legal                         →        - Philosophy, Translation... (da About)
                                             - Legal (da About)
                                             - Version footer (da About)
```

**File da modificare:**

| File | Azione |
|------|--------|
| `src/hooks/useTabSwipeNavigation.ts` | `TAB_ORDER`: rimuovi `'Community'` (4 tab) |
| `src/components/navigation/CustomTabBar.tsx` | Aggiorna labels/icone per 4 tab |
| `App.tsx` | Rimuovi `Community` dal TabNavigator. Rimuovi `PulseScreen` route. |
| `src/features/profile/ProfileScreen.tsx` | Ristruttura 3 tab: You / Friends / Settings. You = Account + Premium. Friends = Soul Friends UI estratta da CommunityScreen. Settings = settings attuali + contenuti About. |
| `src/features/journal/JournalScreen.tsx` | Aggiungi stats card e Hexagram Insights navCard (migrati da Profile→Journey) |
| `src/types/navigation.ts` | Rimuovi `Community` e `Pulse` dalla nav params |

### 1.2 Archivia codice Collective [M]

**ARCHIVIA (non cancellare)** — spostare in `src/features/community/_archive/`:
- `src/features/community/PulseScreen.tsx`
- `src/features/community/pulseInsightGenerator.ts`
- `src/components/wisdom/MysticalGlobe.tsx`
- `src/components/wisdom/InsightsBottomSheet.tsx`

Questi file sono la base per il futuro Cosmic Calendar (Fase 3).

**File da modificare:**
- `src/features/community/CommunityScreen.tsx` — la logica Soul Friends viene estratta e integrata nel tab "Friends" di ProfileScreen. Il file originale viene archiviato.

**Nota**: archiviando MysticalGlobe si puo' rimuovere la dipendenza runtime da `expo-three` e `@expo/browser-polyfill`.

### 1.3 Aggiorna SwipeableTabView [S]

Ogni tab screen ha `<SwipeableTabView currentTab="...">`. Aggiornare:
- `CastScreen.tsx` — rimane `Cast`
- `JournalScreen.tsx` — rimane `Journal`
- `BrowseScreen.tsx` — rimane `Browse`
- `LearnScreen.tsx` — rimane `Learn`, ora e' l'ultimo tab (niente swipe right)

---

## Fase 2: Copy e polish pre-lancio (2-3 giorni)

### 2.1 Migliorare copy e attribuzione Wilhelm [S]

**Problema**: il testo viene dalla traduzione Wilhelm (rivista) ma non e' esplicitato chiaramente.

**Soluzione**: rivedere copy nelle schermate principali, esplicitare la fonte.

**File**: ReadingDetailScreen, HexagramDetailScreen, About/Settings (dopo merge)

### 2.2 CTA verso Learn in Browse [S]

**Problema**: BrowseScreen mostra 64 esagrammi senza guida ne' contesto educativo.

**Soluzione**: aggiungere sezione in BrowseScreen con breve spiegazione + CTA "Master the I Ching →" che naviga a Learn.

**File**: `src/features/browse/BrowseScreen.tsx`

---

## Fase 3: Post-lancio (settimane 2+)

Queste migliorie non bloccano il lancio ma sono nel roadmap:

| Item | Effort | Descrizione |
|------|--------|-------------|
| Onboarding: first cast = onboarding | M | Elimina 3 schermate, annota primo cast con tooltip |
| Living Home Screen | M | CastScreen: ultimo esagramma, daily wisdom, solar term |
| Cosmic Calendar (5° tab) | XL | Solar terms, Wu Xing, tianshi — sostituisce Collective |
| Curiosity Links | M | "Perche'?" micro-lezioni contestuali in ReadingDetail |
| Localizzazione tedesca | XL | i18n framework + traduzione Wilhelm (pubblico dominio 1924) |

---

## Dipendenze

```
Fase 0 (cleanup) ← nessuna dipendenza, si fa subito
Fase 1.1 (tab restructure) ← Fase 0 completata
Fase 1.2 (rimuovi Collective) ← parallela a 1.1
Fase 1.3 (SwipeableTabView) ← dopo 1.1
Fase 2.1 (HexagramDetail Preview/Deep) ← indipendente
Fase 2.2 (Summary Card) ← indipendente
Fase 2.3 (Browse Start Here) ← indipendente
```

Fasi 2.x sono tutte indipendenti tra loro e possono essere parallelizzate.

---

## File critici

- `App.tsx` — hub navigazione, tocca tutte le fasi
- `src/hooks/useTabSwipeNavigation.ts` — TAB_ORDER
- `src/components/navigation/CustomTabBar.tsx` — tab bar UI
- `src/types/navigation.ts` — tipi navigazione
- `src/features/profile/ProfileScreen.tsx` — ristruttura 3 tab (You/Friends/Settings)
- `src/features/journal/JournalScreen.tsx` — arricchito con stats + Insights
- `src/features/community/CommunityScreen.tsx` — Soul Friends estratto, file archiviato
- `src/features/browse/BrowseScreen.tsx` — CTA verso Learn
- `src/features/browse/HexagramDetailScreen.tsx` — copy Wilhelm

---

## Verifica

Per ogni fase:
1. `npx tsc --noEmit` — nessun errore TypeScript
2. `npx expo start` — app si avvia senza crash
3. Test navigazione manuale: tutti i 4 tab raggiungibili, swipe funziona, Friends accessibile da Profile
4. Verificare che nessuna route rimossa sia referenziata (grep per i nomi route)
5. Dev build (`eas build --profile development-device`) per test su device
