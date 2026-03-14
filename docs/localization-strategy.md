# I Ching Oracle — Localization Strategy (DE / ZH)

> Generated: 2026-03-04

## TL;DR

**Tedesco PRIMA. Senza dubbio.**

Il testo originale di Wilhelm è TEDESCO (1924), è di dominio pubblico dal 2001, e non esiste nessuna app I Ching di qualità in lingua tedesca. Blue ocean totale.

Il cinese è interessante ma rischioso (app occidentale su cultura cinese + competizione locale enorme).

---

## 1. Market Size & Opportunity

### DACH (Germania, Austria, Svizzera)

| Metrica | Valore |
|---------|--------|
| Popolazione | ~100M (DE 84M, AT 9M, CH 8.7M) |
| iOS penetration | ~30% DE (ma spesa/utente altissima — #3-4 mercato globale) |
| Mercato spiritualità/esoterica DE | EUR 20-25 miliardi (totale industria) |
| Volume ricerca "I Ging" | ~12,000-18,000/mese in DE |
| Competitor I Ching in tedesco | **Quasi zero** |
| I Ging di Wilhelm in libreria | Mai fuori stampa dal 1924 |

**Vantaggio killer**: Il testo originale di Wilhelm È tedesco. Non è una traduzione — è L'ORIGINALE. E dal 2001 è di dominio pubblico.

### Cina / Taiwan / Hong Kong

| Metrica | Valore |
|---------|--------|
| Popolazione | CN 1.4B, TW 23M, HK 7.5M |
| iOS users Cina | ~350M |
| iOS penetration Taiwan | ~45% |
| Volume ricerca "易经" (Baidu) | 500,000+/mese |
| Competitor | **Centinaia** di app locali consolidate |

**Problema**: Siamo un'app occidentale che interpreta un testo cinese. Rischio culturale alto.

---

## 2. Tedesco — Deep Dive

### Copyright Wilhelm: DOMINIO PUBBLICO

- Richard Wilhelm morto: 1 marzo 1930
- Prima pubblicazione I Ging: 1924 (Eugen Diederichs Verlag)
- Copyright EU: 70 anni dopo morte autore
- **1930 + 70 = 1 gennaio 2001 → DOMINIO PUBBLICO**

Caveat: la traduzione inglese di Baynes (1950) è ancora sotto copyright (Baynes morta 1977 → scade 2048). Ma il testo TEDESCO originale è libero.

### Come Ottenere il Testo Tedesco

1. Scansioni dell'edizione 1924 in biblioteche universitarie tedesche (digitalizzate)
2. Archive.org ha copie scannerizzate delle prime edizioni
3. Vari siti tedeschi ospitano il testo (essendo di dominio pubblico)
4. Approccio: digitalizzare/OCR → proofread con madrelingua tedesco
5. Costo stimato: EUR 500-1,000 per freelancer, oppure Claude per OCR + revisione umana

### ASO Keywords Tedesco

**Primarie:**
- **I Ging** (non "I Ching" — translitterazione tedesca standard!)
- **Buch der Wandlungen** (Libro dei Mutamenti)
- **Orakel** (Oracolo)
- **I Ging Orakel**
- **Hexagramm**
- **Richard Wilhelm** (il nome ha ENORME autorità)

**Secondarie:**
- Weissagung, Wahrsagen, Lebensberatung, Achtsamkeit, Wandlung, Philosophie, Taoismus

### Marketing DACH

**Headline killer**: "Das Original I Ging nach Richard Wilhelm — Erstmals als App"
(L'originale I Ging di Richard Wilhelm — Per la prima volta come app)

- I tedeschi valorizzano: profondità, autenticità, sostanza intellettuale
- Posizionare come filosofia, non come gioco di predizione
- Enfatizzare l'angolo Jung — molto letto in ambienti intellettuali tedeschi
- GDPR/privacy come selling point (la GDPR è nata qui)
- Pricing: EUR 4.99-6.99/mese o EUR 29.99-39.99/anno

---

## 3. Cinese — Deep Dive

### Il Dilemma Fondamentale

Pro entrare nel mercato cinese:
- Mercato enorme
- L'angolo Jung/occidentale è genuinamente unico
- Le app cinesi si concentrano su divinazione, non riflessione filosofica
- Taiwan è accessibile senza barriere regolatorie

Contro:
- App occidentale su testo cinese = rischio appropriazione culturale
- Competizione locale FEROCE (app con milioni di download)
- Cina continentale richiede ICP license + entità cinese
- L'AI interpreta attraverso lente occidentale — utenti cinesi potrebbero trovarlo riduttivo

### Taiwan come Primo Target (non Cina continentale)

**Taiwan è il target chiaro:**
- No ICP license, App Store standard
- Traditional Chinese (ZH-TW)
- Più aperta a prodotti culturali occidentali
- 23M persone, alta iOS penetration
- Serve anche Hong Kong e diaspora cinese

**Cina continentale: rimandare o saltare.**
- Barriere regolatorie (ICP, entità cinese, censura contenuti)
- Divinazione in zona grigia regolatoria
- WeChat/Xiaohongshu marketing richiede presenza locale

### Posizionamento per Taiwan/HK

**NON**: "Vi insegniamo la vostra cultura"
**SÌ**: "East meets West: l'I Ching attraverso la lente junghiana — una prospettiva nata dall'amicizia Wilhelm-Jung che ha cambiato la filosofia occidentale"

---

## 4. Implementazione Tecnica

### Stack Consigliato

```
expo-localization (già installato!) → rilevamento locale
i18next + react-i18next            → framework traduzioni
```

### Struttura File

```
src/i18n/
  index.ts                    -- configurazione i18next
  locales/
    en/
      common.json             -- UI strings (~200 chiavi)
      hexagrams.json          -- nomi/riassunti 64 esagrammi
      hexagrams/1.json...64.json  -- testi completi (lazy loaded)
    de/
      common.json
      hexagrams.json          -- TESTO ORIGINALE WILHELM!
      hexagrams/1.json...64.json
    zh-TW/
      common.json
      hexagrams.json
      hexagrams/1.json...64.json
```

### CJK Typography

- iOS SF Pro/New York → fallback automatico a PingFang SC/TC per cinese
- Line height: 1.7 per CJK (vs 1.5 per latini)
- Font size: +1pt per cinese (caratteri più densi)
- Testo tedesco: ~20-35% più lungo dell'inglese (UI deve adattarsi)
- Testo cinese: ~30-40% più corto dell'inglese

### Oracle AI Multilingua

Claude risponde bene in tedesco (ottima qualità) e in cinese (buona qualità).

```typescript
// oracle-api.ts — aggiungere locale alla richiesta
export interface OracleRequest {
  // ...campi esistenti
  locale: string; // 'en' | 'de' | 'zh-TW'
}
```

Edge Function: adattare system prompt per lingua.

### Effort Stimato

**Framework i18n (una tantum):**

| Task | Ore |
|------|-----|
| Setup i18next + react-i18next | 4-6 |
| Estrarre stringhe hardcoded | 16-24 |
| Creare file traduzione EN base | 4-6 |
| Ristrutturare hexagram-data.ts | 8-12 |
| Locale nell'Oracle API | 2-3 |
| Typography CJK | 4-6 |
| Language selector in Settings | 3-4 |
| Widget localization (SwiftUI) | 4-6 |
| Testing | 8-12 |
| **Totale framework** | **50-75 ore** |

**Per ogni nuova lingua:**

| Task | Ore |
|------|-----|
| Tradurre common.json (~200 chiavi) | 2-4 |
| Tradurre/recuperare testi esagrammi (64) | 20-40 |
| Tradurre trigrammi, saggi, learning | 8-12 |
| App Store metadata | 2-3 |
| QA e test layout | 8-12 |
| **Totale per lingua** | **40-70 ore** |

---

## 5. Costi Traduzione (non parli DE/ZH)

### Tedesco

| Cosa | Come | Costo |
|------|------|-------|
| Testi esagrammi | DOMINIO PUBBLICO — digitalizzare, non tradurre | EUR 500-1,000 (freelancer OCR + proofread) |
| Stringhe UI (~3,000 parole) | Claude/GPT + revisione professionale | EUR 240-450 |
| App Store metadata | Specialista ASO tedesco | EUR 100-200 |
| **Totale tedesco** | | **EUR 800-1,500** |

### Cinese (Traditional)

| Cosa | Come | Costo |
|------|------|-------|
| Testi classici cinesi | Dominio pubblico (2000+ anni) + spiegazioni moderne | USD 500-1,000 |
| Stringhe UI (~3,000 parole) | AI + revisione professionale | USD 240-360 |
| Revisione culturale | CRITICA — esperto I Ching cinese | USD 500-1,000 |
| **Totale cinese** | | **USD 1,500-3,000** |

### Prioritizzazione Stringhe

1. **Fase 1 (MVP)**: UI navigazione + nomi esagrammi + listing App Store
2. **Fase 2**: Testi completi esagrammi + onboarding + premium
3. **Fase 3**: Learning content, saggi, accessibility labels
4. **Fase 4**: Community features

Fase 1 (30-40% contenuto) è sufficiente per il lancio — il resto cade in fallback inglese.

---

## 6. ROI per Locale

### Tedesco (DACH)

| Metrica | Stima |
|---------|-------|
| Mercato indirizzabile | 2-5M utenti potenziali |
| Download Anno 1 (con ASO, no paid) | 5,000-15,000 |
| Conversion premium 3-5% | 150-750 subscriber |
| Revenue a EUR 39.99/anno | **EUR 6,000-30,000/anno** |
| Investimento | ~EUR 1,500 + 90-130 ore dev |
| **Breakeven** | **3-6 mesi** |

### Cinese (Taiwan/HK)

| Metrica | Stima |
|---------|-------|
| Mercato indirizzabile | 1-3M utenti potenziali |
| Download Anno 1 | 2,000-8,000 (alta competizione) |
| Conversion 2-3% | 40-240 subscriber |
| Revenue a USD 29.99/anno | **USD 1,200-7,200/anno** |
| Investimento | ~USD 3,000 + 130-180 ore dev |
| **Breakeven** | **6-12 mesi (incerto)** |

---

## 7. Piano d'Azione

### Fase 0 — Framework i18n (2-3 settimane, fare una volta)
- [ ] Setup i18next + react-i18next
- [ ] Estrarre tutte le stringhe inglesi in file traduzione
- [ ] Ristrutturare hexagram data per locale
- [ ] Aggiungere locale all'Oracle API
- [ ] Language selector in Settings

### Fase 1 — Lancio Tedesco (4-6 settimane dopo Fase 0)
- [ ] Digitalizzare testo originale Wilhelm (dominio pubblico)
- [ ] AI-tradurre UI + revisione professionale
- [ ] Metadata App Store tedesco
- [ ] Beta tester tedeschi (reclutare su Reddit r/iging / forum tedeschi)
- [ ] Lancio su App Store DE/AT/CH

### Fase 2 — Cinese Traditional (8-12 settimane dopo Fase 1, opzionale)
- [ ] Recuperare testi classici cinesi + spiegazioni moderne
- [ ] Tradurre UI in Traditional Chinese
- [ ] Revisione sensibilità culturale
- [ ] Lancio Taiwan/HK

### Fase 3 — Giapponese (opzionale)
- [ ] Solo se DE e/o ZH performano bene
- [ ] Giappone ha alta iOS penetration e willingness to pay
