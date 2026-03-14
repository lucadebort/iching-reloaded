# Journal Feature — Proposal

> Generated: 2026-03-04
> Status: IDEA — da discutere e raffinare
> Origine: conversazione sulla doppia utenza (newcomer vs expert)

---

## Il Problema

L'app attualmente e' un "generatore di letture". Fai il casting → vedi il risultato → fine.

Due problemi:
1. **Nessun motivo per tornare** se non fai una nuova lettura
2. **Utenti esperti** che usano monete fisiche, yarrow stalk, o altri metodi NON hanno modo di usare l'app come compagna di pratica

Il Profile attualmente contiene la cronologia letture, ma e' un elenco passivo. Non c'e' modo di:
- Registrare letture fatte fuori dall'app
- Vedere pattern nelle proprie letture
- Avere insight sulla propria pratica nel tempo

---

## La Proposta: Journal Tab

Un tab dedicato che trasforma l'app da "generatore" a "compagno di pratica".

### Struttura

```
┌──────────────────────────┐
│        JOURNAL           │
├──────────────────────────┤
│                          │
│   [+ Add Reading]        │  ← Bottone prominente
│                          │
├──────────────────────────┤
│                          │
│   YOUR INSIGHTS          │  ← Pattern recognition
│   ┌────────────────────┐ │
│   │ The Well appeared  │ │
│   │ 3 times this month │ │
│   │                    │ │
│   │ Your most active   │ │
│   │ line: Line 3       │ │
│   │ (transformation)   │ │
│   └────────────────────┘ │
│                          │
├──────────────────────────┤
│                          │
│   RECENT READINGS        │
│                          │
│   ┌────────────────────┐ │
│   │ 🪙 Hex 48: Well   │ │  ← Icona monete = fatto con app
│   │ Mar 4, 2026        │ │
│   │ "Should I change..." │ │
│   └────────────────────┘ │
│                          │
│   ┌────────────────────┐ │
│   │ ✎ Hex 29: Abyss   │ │  ← Icona penna = registrato manualmente
│   │ Mar 3, 2026        │ │
│   │ "Morning reading"  │ │
│   └────────────────────┘ │
│                          │
│   [View all readings]    │
│                          │
└──────────────────────────┘
```

### Flusso "Add Reading" (Lettura Manuale)

```
Step 1 — COSTRUISCI L'ESAGRAMMA

  Tap per ogni linea (dal basso verso l'alto, come nella tradizione):

  Line 6: [Yang ═══] [Yin ══ ══] [Old Yang ⊕] [Old Yin ⊗]
  Line 5: [Yang ═══] [Yin ══ ══] [Old Yang ⊕] [Old Yin ⊗]
  Line 4: [Yang ═══] [Yin ══ ══] [Old Yang ⊕] [Old Yin ⊗]
  Line 3: [Yang ═══] [Yin ══ ══] [Old Yang ⊕] [Old Yin ⊗]
  Line 2: [Yang ═══] [Yin ══ ══] [Old Yang ⊕] [Old Yin ⊗]
  Line 1: [Yang ═══] [Yin ══ ══] [Old Yang ⊕] [Old Yin ⊗]

  Alternativa: "draw mode" (come esercizio draw-trigram nel Learn tab)
  L'utente disegna/tap le linee una per una, l'esagramma si costruisce live

Step 2 — L'APP RICONOSCE

  "Hexagram 48: The Well"
  "Lines 3 and 5 are changing"
  "Evolves into → Hexagram 29: The Abyss"

  [Quick Meaning dell'esagramma appare qui]

Step 3 — AGGIUNGI CONTESTO (opzionale)

  Domanda: [testo libero, opzionale]
  Metodo: [Coins / Yarrow / Other]
  Note: [testo libero, opzionale]
  Data: [oggi di default, modificabile per letture passate]

Step 4 — SALVA

  → Lettura salvata nel DB con flag `source: 'manual'`
  → Naviga alla ReadingDetail (stessa screen delle letture app!)
  → Oracle AI disponibile anche per letture manuali (premium?)
```

### Due opzioni per l'input delle linee

**Opzione A — "Stack mode" (semplice)**
6 righe, ognuna con 4 bottoni: Yang, Yin, Old Yang (changing), Old Yin (changing).
L'utente tap 6 volte, l'esagramma si costruisce dal basso.

**Opzione B — "Draw mode" (immersivo)**
Simile all'esercizio draw-trigram nel Learn tab.
L'utente "disegna" ogni linea con un gesto (swipe continuo = yang, swipe interrotto = yin).
Piu' contemplativo, ma piu' lento.

**Raccomandazione**: Opzione A come default, Opzione B come feature premium futura.

---

## Hexagram Insights

Pattern recognition sulle proprie letture:

### Dati Tracciabili (gia' nel DB SQLite)
- Frequenza esagrammi (quali tornano?)
- Linee mutanti piu' frequenti (quale posizione e' piu' attiva?)
- Trend temporali (periodi di "fuoco" vs "acqua")
- Trigrammi dominanti nella pratica personale

### Possibili Insight Card
```
"The Well has appeared 3 times in the last month.
 Water and nourishment are recurring themes in your practice."

"Line 3 is your most active changing line.
 Position 3 represents the transition from inner to outer —
 you're often at a threshold."

"Your readings this month are dominated by Water trigrams (☵).
 A season of depth and emotion."
```

### Privacy Note
Tutti i dati restano locali (SQLite). Nessun upload. Gli insight sono calcolati on-device.

---

## Impatto sul Profile

Il Profile attuale contiene:
- Avatar + nome
- Cronologia letture (SPOSTATA → Journal)
- Settings
- Premium
- Account management

Con il Journal come tab dedicato, il Profile diventa snello:
- Avatar + nome
- Settings (notifiche, tema, unita'...)
- Premium status
- Account (sign in/out, delete)
- App info (versione, privacy, terms)

---

## Impatto sulla Tab Bar

### Attuale
```
[Cast] [Browse] [Learn] [Community] [Profile]
```

### Proposto
```
[Cast] [Journal] [Browse] [Learn] [Profile]
```

Il tab "Community" (The Unconscious) viene rimosso o spostato.
Ragioni:
- Era gia' confuso per i newcomer (da audit UX)
- I dati sono generati, non reali
- Il Journal ha piu' valore pratico immediato

Alternative:
- Community diventa una sezione DENTRO il Profile
- Community diventa accessibile dal Browse (come "what's trending")

---

## Connessione con Quick Meanings

Le letture manuali usano la stessa ReadingDetail screen.
Quindi il Quick Meaning appare anche per chi registra una lettura manuale.

Questo crea un ciclo virtuoso:
1. Esperto fa lettura con monete fisiche
2. Registra nell'app
3. Vede il Quick Meaning → "si', cattura bene l'essenza"
4. Opzionalmente consulta Oracle AI per interpretazione personalizzata
5. Aggiunge note personali

L'app diventa il **diario della pratica**, non solo il generatore di letture.

---

## Priorita'

Questa feature e' P1 (dopo Quick Meanings) perche':
- Quick Meanings sono necessari per rendere la ReadingDetail comprensibile
- Il Journal usa la ReadingDetail, quindi beneficia automaticamente dei Quick Meanings
- Ma il Journal crea la RETENTION che manca all'app

### Fasi di implementazione

**Fase 1 — Journal base (1-2 giorni)**
- Nuovo tab Journal con lista letture (spostata da Profile)
- [+ Add Reading] con stack mode (6 tap)
- Salva nel DB con source='manual'
- Apre ReadingDetail standard

**Fase 2 — Insights (1 giorno)**
- Calcolo frequenze esagrammi/linee
- 2-3 insight card in cima al Journal
- Aggiornamento automatico

**Fase 3 — Polish (1 giorno)**
- Animazioni costruzione esagramma
- Data picker per letture passate
- Metodo di casting (coins/yarrow/other)
- Profile snellito

---

## Rischi

| Rischio | Mitigazione |
|---------|-------------|
| Tab bar troppo cambiata | Cambiamento graduale, Community era gia' problematica |
| Add Reading troppo complesso | Stack mode e' 6 tap, <10 secondi |
| Insights banali | Iniziare con 2-3 pattern semplici, espandere con il tempo |
| Utenti non capiscono Old Yang / Old Yin | Tooltip inline: "A changing yang line — strong but about to shift" |
