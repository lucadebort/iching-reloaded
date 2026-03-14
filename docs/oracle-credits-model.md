# Oracle Credits Model

> Data: 2026-03-04
> Status: Approvato concettualmente, non implementato

## Motivazione

Il modello "free: 2/day, premium: unlimited" ha problemi:
- **Free**: 2/giorno scadono a mezzanotte → nessuna urgenza, nessun valore percepito
- **Premium "unlimited"**: a $0.02-0.05/chiamata API, rischio costo incontrollato
- **Misleading**: dire "unlimited" con cap nascosto è scorretto

## Modello a Crediti

### Free Tier
| Aspetto | Valore |
|---------|--------|
| Crediti iniziali | **10** |
| Scadenza | **Mai** (i crediti restano per sempre) |
| Crediti mensili | Nessuno |
| Bonus | +2 per Learning Gate completato |

L'utente li usa quando vuole davvero chiedere qualcosa. Più valore percepito.

### Premium Tier ($3.99/mese o $19.99/anno)
| Aspetto | Valore |
|---------|--------|
| Crediti mensili | **30** |
| Cap giornaliero | **3/giorno** |
| Rollover | **No** (non si accumulano tra mesi) |
| Scadenza | Fine mese |

~1/giorno in media, il cap evita abuso. Costo stimato: $0.60-1.50/mese → sostenibile.

### Bonus Credits (Free + Premium)
| Evento | Crediti |
|--------|---------|
| Learning Gate completato | +2 |
| *(Futuro)* Invita amico (referral) | +3 |
| *(Futuro)* Solstizi / Capodanno cinese | +1 |

## Data Model

```typescript
// Free user storage
interface FreeUsage {
  freeCredits: number;    // Starts at 10, decremented on use
  bonusCredits: number;   // From learning gates, events
  // total available = freeCredits + bonusCredits
}

// Premium user storage
interface PremiumUsage {
  monthlyCredits: number;  // 30, reset each month
  usedThisMonth: number;   // 0-30
  usedToday: number;       // 0-3 (daily cap)
  monthStart: string;      // "2026-03" (for monthly reset)
  todayDate: string;       // "2026-03-04" (for daily reset)
}
```

## Migrazione

Utenti esistenti con vecchio formato `{ count, date }`:
- Free: assegnare 10 - count crediti (minimo 5)
- Premium: iniziare da 30 crediti mese corrente

## File da Modificare

| File | Cambiamento |
|------|-------------|
| `src/hooks/useOracleUsage.ts` | Riscrittura completa: nuovo data model, logica crediti |
| `src/features/premium/PremiumScreen.tsx` | Copy: "30 Oracle credits/month" invece di "Unlimited" |
| `src/features/cast/ReadingDetailScreen.tsx` | UI: mostrare crediti rimanenti |
| `src/lib/storage.ts` | Aggiungere chiave `@iching:oracle_credits` |
| `src/components/oracle/OracleExperience.tsx` | Aggiornare check canUseOracle |

## Copy Premium Screen (proposta)

```
ORACLE CREDITS
Free: 10 credits to start — use them whenever you want
Premium: 30 credits/month (up to 3/day)

BONUS CREDITS
Complete learning gates to earn more Oracle credits
```
