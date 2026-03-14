# I Ching Oracle — UX & Communication Audit

> Generated: 2026-03-04
> Prospettiva: utente che non sa NULLA dell'I Ching, ha scaricato l'app perché era bella

---

## Verdetto

**App bellissima, ma costruita per chi conosce già l'I Ching.** Un newcomer si perde in 3-5 minuti. Il design è al 95%, ma manca il 5% che trasforma "bello ma confuso" in "bello E comprensibile".

---

## Punti di Abbandono Stimati

| Momento | % che abbandona | Perché |
|---------|----------------|--------|
| Dopo onboarding (screen 2) | ~10-15% | Non capisce cos'è un esagramma |
| Su Reading Detail | ~25-30% | Testo classico incomprensibile senza contesto |
| Quando Oracle AI chiede sign-in | ~40-50% | "Perché devo registrarmi per capire la mia lettura?" |
| Su tab Collective / The Unconscious | ~15-20% | Non capisce cosa sia |

---

## Problemi Critici

### 1. NESSUNA SPIEGAZIONE DI COSA SIA L'I CHING

L'onboarding assume che l'utente sappia già. Il testo attuale:
> "Three thousand years of wisdom. Cast the coins. Receive guidance."

Un newcomer non sa se è un gioco, un'app di meditazione, un oracolo, o cosa.

**Suggerimento:**
> "An ancient oracle for modern clarity.
> The I Ching uses coins and symbols to reveal insight about your life.
> Ask a question. Cast the coins. Receive your reading."

### 2. GERGO SENZA DEFINIZIONI

Termini usati ovunque, mai spiegati:

| Termine | Dove appare | Utente pensa |
|---------|-------------|-------------|
| Hexagram | Ovunque | "Cos'è?" |
| Trigram | Reading Detail, Browse | "???" |
| Changing lines | Reading Detail | "Perché alcune linee cambiano?" |
| Yin/Yang | Casting, Learning | "Ok... e quindi?" |
| Yarrow stalks | Premium, Method screen | "Bastoncini di cosa?" |
| Judgment / Image | Reading Detail | "Testo antico incomprensibile" |
| King Wen Sequence | Browse screen | "Chi è King Wen?" |

### 3. TESTO CLASSICO SENZA TRADUZIONE MODERNA

ReadingDetailScreen mostra "The Judgment" e "The Image" direttamente dal testo antico:
> "The town may be changed, but the well cannot be changed. It neither decreases nor increases."

**Reazione dell'utente**: "E questo cosa c'entra con la mia domanda?"

**Manca**: 2-3 frasi di interpretazione moderna PRIMA del testo classico:
> "The Well represents a source of steady nourishment and renewal.
> In your situation, this suggests finding or strengthening your foundation."

### 4. ORACLE AI RICHIEDE SIGN-IN SENZA SPIEGARE IL VALORE

Flusso attuale:
1. Utente fa una lettura
2. Vede "Consult the Oracle" in fondo
3. Tap → Modale sign-in appare
4. Utente pensa: "Perché devo registrarmi per capire la mia lettura?"
5. Chiude l'app

**Manca**: spiegazione PRIMA del modale sign-in:
> "Sign in to receive a personalized AI interpretation.
> The Oracle analyzes your question, hexagram, and changing lines
> to give you a custom reading tailored to your situation."

### 5. TAB "THE UNCONSCIOUS" È CONFUSA

- Nessuna spiegazione di cosa sia o perché usarla
- "Active Souls: 100" → "Qualcuno mi sta guardando?"
- I dati sono generati deterministicamente (non sono dati reali di comunità)
- "Sync" button senza contesto → "Sta uploadando i miei dati?"

**Suggerimento**: Rinominare in "Collective Wisdom" o "Community Insights" con spiegazione chiara.

### 6. TROPPE ATTIVITÀ "COMING SOON" NEL LEARN TAB

7+ attività sono placeholder. L'utente tap → "In Preparation — New practices arrive with future updates." → L'app sembra incompleta.

### 7. BROWSE: 64 ESAGRAMMI SENZA GUIDA

Griglia di 64 esagrammi senza contesto. Nessuna sezione "Start here", "Most common", o "Featured". Overwhelming per un newcomer.

### 8. PREMIUM VAGO

Feature descriptions troppo brevi. L'utente non sa:
- Qual è il limite free? (2 Oracle/giorno non è menzionato nella premium screen)
- Cosa significa "Advanced Insights"?
- Cosa cambia concretamente tra free e premium?

---

## Raccomandazioni per Screen

### ONBOARDING

**Screen 1 — Aggiungere spiegazione:**
```
Attuale: "Three thousand years of wisdom. Cast the coins. Receive guidance."

Nuovo: "An ancient oracle for modern clarity.
The I Ching uses coins and symbols to reveal insight about your life.
Ask a question. Cast the coins. Receive your reading."
```

**Screen 2 — Aggiungere contesto meccanico:**
```
Dopo il primo lancio di monete:
"Each throw of the coins creates one line of your hexagram.
Heads and tails determine if the line is solid (Yang) or broken (Yin)."

Dopo che appare l'esagramma:
"Your hexagram is formed — a symbol of the energy in your situation.
This one, The Well, speaks of nourishment and inner resources."
```

**Screen 3 — Rendere azionabile:**
```
Attuale: "Your oracle awaits."

Nuovo: "You're ready.
Ask anything — from 'What do I need to know today?'
to 'Should I make this change?'
The oracle answers through ancient symbols."
```

### CAST SCREEN

```
Attuale: "The oracle speaks from the unconscious"

Nuovo: "Ask a question, cast the coins.
Your reading will guide you toward clarity."
```

### READING DETAIL SCREEN

**Aggiungere "Quick Meaning" in cima:**
```
PRESENT SITUATION
Hexagram 48: The Well (井 · Jǐng)

Quick Insight:
"The Well represents steady nourishment and renewal.
In your situation, this suggests finding your foundation —
the source that never dries up."

[Poi mostrare Judgment/Image classici sotto]
```

**Spiegare i trigrammi:**
```
THE STRUCTURE
This hexagram is made of two trigrams (three-line symbols):

☲ Upper: Wind — gentleness, flexibility
☳ Lower: Thunder — activation, movement

Together: Change that penetrates gently but moves powerfully.
```

**Spiegare le linee mutanti:**
```
LINES THAT ARE TRANSFORMING
Some lines in your hexagram are "changing" — they show areas
where your situation is actively shifting. As they transform,
your hexagram evolves into a new one:
```

**Spiegare il Future Outcome:**
```
As the changing lines transform, your reading evolves into...
Hexagram 29: The Abyss — a time of depth and navigation.
This isn't negative — it's the next phase of your journey.
```

### BROWSE SCREEN

```
Attuale: "64 of 64 Hexagrams · King Wen Sequence"

Nuovo: "64 Hexagrams of Change
Tap any hexagram to explore its meaning."
```

Aggiungere sezione "Start Here" o "Essential Hexagrams" (1, 2, 11, 12, 63, 64).

### LEARN TAB

Aggiungere descrizioni concrete alle Gate:
```
Gate I: Yin & Yang
"The two forces that shape everything.
Learn to recognize solid (Yang) and broken (Yin) lines —
the building blocks of every hexagram."
→ [Start Here]
```

### COMMUNITY TAB

Rinominare "The Unconscious" → "Collective Insights":
```
"See what energies are active in the I Ching community right now.
Which hexagrams are people casting? What patterns are emerging?"
```

### PREMIUM SCREEN

Mostrare limiti free vs premium:
```
ORACLE INSIGHTS
Free: 2 AI interpretations per day
Premium: Unlimited personalized readings

YARROW STALKS METHOD
Free: Three-coin method
Premium: Traditional 50-stalk method (more contemplative, deeper)
```

---

## Tono & Voce

| Attuale | Problema | Suggerimento |
|---------|----------|-------------|
| "The oracle speaks from the unconscious" | Criptico per newcomer | "Your reading reveals what you need to know" |
| "The Dual Nature — Where all understanding begins" | Vago | "Yin & Yang — The two forces that shape everything" |
| "In Preparation — New practices arrive with future updates" | Sembra incompleto | Descrivere cosa sarà l'attività + data stimata |
| "King Wen Sequence" | Gergo accademico | "Traditional order" o rimuovere |
| "Soul Friends" | Mistico ma confuso | "Your Circle" o "Friends" |

**Principio guida**: Mistico MA comprensibile. L'utente deve sentire l'atmosfera contemplativa senza sentirsi escluso dalla comprensione.

---

## Priorità Implementazione

### P0 — Fare PRIMA del lancio (1-2 giorni)
1. ~~Riscrivere testi onboarding (3 screen, 30 min)~~ DONE — Screen1 + Screen4 riscritti (2026-03-04)
2. Aggiungere "Quick Meaning" in ReadingDetailScreen — EVOLUTO in Preview/Deep redesign (vedi `docs/reading-screen-redesign.md`)
3. ~~Aggiungere contesto al sign-in per Oracle AI (30 min)~~ DONE — messaggio esplicativo + nota privacy (2026-03-04)
4. ~~Riscrivere Cast screen quote (5 min)~~ DONE — "Ask your question. The coins will answer." (2026-03-04)

### P1 — Fare nella prima settimana
5. Spiegare trigrams in Reading Detail (1 ora) — assorbito dal Preview/Deep redesign
6. Spiegare changing lines e future outcome (1 ora) — assorbito dal Preview/Deep redesign
7. ~~Riscrivere Browse screen header (15 min)~~ DONE — "64 Hexagrams of Change", King Wen rimosso (2026-03-04)
8. ~~Chiarire premium screen con limiti free/premium (1 ora)~~ DONE — descrizioni concrete, limite free 2/day esplicito, yarrow spiegato (2026-03-04)

### P2 — Fare nel primo mese
9. ~~Rinominare e chiarire Community tab (2-3 ore)~~ DONE — "The Unconscious" → "Collective", descrizione chiarita, "Shared Tension" → "Common Theme" (2026-03-04)
10. ~~Aggiungere descrizioni alle Learning Gates (1 ora)~~ DONE — taglines concreti per ogni gate, subtitle "FIVE GATES TO UNDERSTANDING" (2026-03-04)
11. ~~Sostituire "Coming Soon" con descrizioni concrete (1 ora)~~ DONE — ComingSoonScreen mostra nome e descrizione attività specifica + "Coming in a future update" (2026-03-04)
12. Aggiungere sezione "Start Here" nel Browse (2 ore) — SKIPPED (decisione utente)
