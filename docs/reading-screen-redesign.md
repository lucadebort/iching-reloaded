# Reading Screen — Redesign v2: Preview / Deep Reading

> Generated: 2026-03-04
> Status: PROPOSTA v2 — da discutere
> File target: src/features/cast/ReadingDetailScreen.tsx (938 righe attuali)
> Supersedes: v1 (layout additivo con Quick Meaning)

---

## Il Cambio di Paradigma

~~v1: "Aggiungiamo Quick Meaning alla Reading esistente"~~ → troppo additivo.

**v2: La Reading ha DUE LIVELLI.**

| | Preview | Deep Reading |
|---|---|---|
| **Per chi** | Newcomer (e chiunque vuole il succo) | Esperto che vuole il Wilhelm completo |
| **Cosa mostra** | Esagramma + Quick Meaning + linee in motion + evoluzione + Oracle | + Judgment + Image + Commentary + Full line texts + Trigram analysis |
| **Basta da sola?** | SI'. Il 70% degli utenti non ha bisogno di altro | Si' — e' il testo completo |
| **Azione per passare** | "Go deeper" o scroll naturale | Gia' li' |
| **Tono** | Evocativo, moderno, accessibile | Classico, accademico, Wilhelm |

La Preview non e' una versione "ridotta". E' una **lettura completa in se'**. Chi vuole di piu', approfondisce.

---

## Problemi della Screen Attuale

```
Header → Hexagram Visual → Trigrams → Judgment → Image → Changing Lines → Future → Oracle → Notes
```

1. **Nessun ponte** tra l'esagramma e il testo classico incomprensibile
2. **Tutto allo stesso livello**: trigrammi, Judgment, linee mutanti — tutto ammassato senza gerarchia
3. **Il newcomer si perde** dopo il visual dell'esagramma
4. **L'esperto deve scrollare** attraverso roba che conosce gia' per arrivare alle linee

---

## Layout: Preview (Livello 1)

Questo e' quello che TUTTI vedono appena aprono la lettura.

```
┌──────────────────────────┐
│ ← Your Reading      ↗   │
├──────────────────────────┤
│                          │
│   PRESENT SITUATION      │
│        48                │
│      ══════              │
│      ══  ══              │
│      ══════              │
│      ══════              │
│      ══  ══              │
│      ══════              │
│                          │
│   The Well               │
│   井 · Jǐng              │
│                          │
│   A well at the center   │  Quick Meaning:
│   of a town that may     │  LA lettura.
│   rise or fall. The      │  Autosufficiente.
│   water does not change. │  Evocativa.
│   This hexagram speaks   │  3-5 frasi.
│   to what endures        │
│   beneath the surface —  │
│   the source that        │
│   nourishes regardless   │
│   of circumstance.       │
│                          │
├──────────────────────────┤  (solo se ci sono changing lines)
│                          │
│   LINES IN MOTION        │
│                          │
│   Line 3                 │
│   "A force still         │  Quick Line Meaning
│   underground, not yet   │  1-2 frasi
│   visible. The impulse   │
│   exists but the time    │
│   to act has not         │
│   arrived."              │
│                          │
│   Line 5                 │
│   "Strength recognized   │
│   by others. The well    │
│   is clear, and people   │
│   drink from it."        │
│                          │
├──────────────────────────┤  (solo se ci sono changing lines)
│                          │
│   EVOLVES INTO           │
│                          │
│   29: The Abyss          │
│   坎 · Kǎn               │
│   [visual piccolo]       │
│                          │
│   "Water flowing into    │  Quick Meaning del
│   a ravine, then         │  futuro hexagram
│   flowing on. Danger     │
│   is real, but so is     │
│   depth."                │
│                          │
├──────────────────────────┤
│                          │
│       Go Deeper          │  ← Invito chiaro
│   Explore the classical  │     ma non pressante
│   Wilhelm text           │
│                          │
├──────────────────────────┤
│                          │
│   ORACLE INTERPRETATION  │
│   [Consult the Oracle]   │
│                          │
├──────────────────────────┤
│                          │
│   YOUR REFLECTIONS       │
│   [Add Notes]            │
│                          │
└──────────────────────────┘
```

### Cosa c'e' nella Preview
1. **Hexagram visual + nome + chinese** (invariato)
2. **Quick Meaning** — testo evocativo, serif italic, il cuore della Preview
3. **Lines in Motion** — Quick Line Meanings per ogni linea changing (se presenti)
4. **Evolves Into** — futuro esagramma con il suo Quick Meaning (se changing lines)
5. **"Go Deeper"** — invito ad approfondire (NON obbligatorio)
6. **Oracle** — interpretazione AI personalizzata
7. **Notes** — riflessioni personali

### Cosa NON c'e' nella Preview
- Trigrams (solo per esperti)
- Judgment / Image classici (il Quick Meaning li sostituisce per il newcomer)
- Commentary di Wilhelm (livello accademico)
- Full line texts (le Quick Line Meanings bastano)

---

## Layout: Deep Reading (Livello 2)

L'esperto tappa "Go Deeper" (o equivalente). La screen si espande con il contenuto classico.

### Opzione A — Expand in-place

"Go Deeper" espande la sezione sotto, pushando Oracle e Notes piu' in basso.
Il contenuto classico appare con animazione dolce.

```
├──────────────────────────┤
│                          │
│   THE CLASSICAL TEXT     │
│                          │
│   STRUCTURE              │
│   ☴ Wind · gentleness    │
│   ☵ Water · depth        │
│                          │
│   THE JUDGMENT           │
│   "The town may be       │
│   changed, but the well  │
│   cannot be changed..."  │
│                          │
│   Commentary             │
│   [Wilhelm commentary    │
│    text, sans, muted]    │
│                          │
│   THE IMAGE              │
│   "Wind over water..."   │
│                          │
│   Commentary             │
│   [Wilhelm commentary]   │
│                          │
│   FULL LINE TEXTS        │
│   Line 1: [Wilhelm text] │
│   Line 2: [Wilhelm text] │
│   ...                    │
│   Line 6: [Wilhelm text] │
│                          │
│       Collapse ▴         │
│                          │
├──────────────────────────┤
│   ORACLE INTERPRETATION  │
│   ...                    │
```

### Opzione B — Navigate to new screen

"Go Deeper" apre una nuova screen modale con SOLO il contenuto classico.
La Preview resta intatta sotto.

```
┌──────────────────────────┐
│ ← Classical Text    Done │
├──────────────────────────┤
│                          │
│   Hexagram 48: The Well  │
│                          │
│   STRUCTURE              │
│   ☴ Wind / ☵ Water       │
│                          │
│   THE JUDGMENT           │
│   [full text]            │
│   [commentary]           │
│                          │
│   THE IMAGE              │
│   [full text]            │
│   [commentary]           │
│                          │
│   ALL LINES              │
│   [full line texts with  │
│    commentary]           │
│                          │
└──────────────────────────┘
```

### Raccomandazione: Opzione A (expand in-place)

Perche':
- L'utente rimane nello stesso contesto
- Puo' scorrere tra Quick Meaning e testo classico senza perdere il filo
- Meno navigazione, piu' fluido
- Il "Collapse" permette di tornare alla Preview
- L'esperto che vuole sempre il testo aperto: salviamo la preferenza

---

## Il Principio "Go Deeper"

Il "Go Deeper" non e' solo un bottone. E' il principio dell'intera screen:

> **Ogni sezione ha un livello base (evocativo) e un livello profondo (classico).**
> Il livello base basta. Il livello profondo e' sempre disponibile.

Questo si applica a:
- **Hexagram**: Quick Meaning (base) → Judgment + Image (deep)
- **Lines**: Quick Line Meaning (base) → Full Wilhelm text + commentary (deep)
- **Future**: Quick Meaning futuro (base) → Judgment futuro (deep)
- **Trigrams**: non presenti in base → appaiono nel deep

---

## Implicazioni UX

### Per il Newcomer
1. Apre la lettura
2. Vede l'esagramma, legge il Quick Meaning → "ah, capisco"
3. Vede le linee in motion → "ok, queste parti stanno cambiando"
4. Vede l'evoluzione → "ecco dove sto andando"
5. Opzionalmente consulta l'Oracle per interpretazione personalizzata
6. Scrive le sue riflessioni
7. **Mai visto il testo classico. Non ne ha avuto bisogno. Non si sente perso.**

### Per l'Esperto
1. Apre la lettura
2. Legge il Quick Meaning → annuisce
3. Tappa "Go Deeper"
4. Legge Judgment, Image, Commentary, Full Lines → fa la sua interpretazione
5. NON usa l'Oracle (o lo usa per curiosita')
6. Scrive le sue riflessioni
7. **Ha avuto accesso al testo completo Wilhelm. Non si sente insultato.**

### Per chi torna a rileggere
1. Riapre una vecchia lettura
2. Il Quick Meaning gli ricorda subito di cosa si trattava
3. Se vuole rileggere il testo classico: "Go Deeper" e' li'
4. Se aveva usato l'Oracle: la risposta e' salvata

---

## Dati Necessari

### Quick Meanings (448 testi statici)
- 64 hexagram Quick Meanings (3-5 frasi, max 60 parole ciascuno)
- 384 line Quick Meanings (1-2 frasi, max 30 parole ciascuno)
- Generati una tantum seguendo `docs/quick-meaning-guidelines.md`
- Registro: evocativo (vedi guidelines per definizione ed esempi)

### Struttura dati proposta
```typescript
// src/lib/quick-meanings.ts
export const quickMeanings: Record<number, {
  hexagram: string;  // 3-5 frasi evocative
  lines: Record<number, string>;  // 6 linee, 1-2 frasi ciascuna
}> = {
  1: {
    hexagram: "Heaven in motion, pure and unceasing. This is the energy of origin — the first impulse before form. Everything begins here: initiative, strength, the will to act. But pure force without direction exhausts itself.",
    lines: {
      1: "A force still underground, not yet visible. The impulse exists but the time to act has not arrived.",
      2: "The dragon appears in the field. Influence becomes visible. Others begin to recognize what you carry.",
      3: "Active all day, watchful at night. Intensity without rest. The danger here is burning without pause.",
      4: "A leap — but not yet committed. You hover between depths and heights. Either direction is still possible.",
      5: "The dragon flies in the heavens. Full power, fully expressed. This is the moment of greatest reach.",
      6: "Strength that has overreached. The peak is behind, not ahead. What was power becomes isolation.",
    }
  },
  // ...64
};
```

---

## Impatto su Altre Screen

### Browse Screen
Quando un utente tap un esagramma nel Browse, vede la stessa struttura Preview.
"Go Deeper" porta al Wilhelm. Questo E' il track dell'esperto.

### Widget
Il Quick Meaning nel widget medium (al posto del Judgment troppo criptico).

### Sharing
La card condivisibile include il Quick Meaning — comprensibile per chi la riceve.

### Journal (proposta separata)
Le letture manuali usano la stessa ReadingDetail con Preview/Deep.

---

## Implementazione Stimata

| Step | Effort | Note |
|------|--------|------|
| 1. Generare 64 Quick Meanings | 2-3 ore | Claude + revisione manuale |
| 2. Generare 384 Line Meanings | 4-6 ore | Claude + revisione manuale |
| 3. Creare quick-meanings.ts | 30 min | Data file |
| 4. Ristrutturare ReadingDetailScreen | 4-6 ore | Preview/Deep split |
| 5. "Go Deeper" expand con animazione | 1-2 ore | LayoutAnimation o Reanimated |
| 6. Integrare in Browse screen | 1 ora | Same component |
| 7. Aggiornare widget text | 30 min | Quick Meaning al posto di Judgment |
| 8. Test + polish | 1-2 ore | |
| **Totale** | **~12-18 ore** | |

---

## Rischi e Mitigazioni

| Rischio | Mitigazione |
|---------|-------------|
| Quick Meanings banali/imprecisi | Guidelines rigorose + revisione manuale dei 64 |
| Esperto non trova il testo classico | "Go Deeper" visivamente chiaro + preference "always expanded" |
| Preview troppo corta (sembra vuota) | Quick Meaning 3-5 frasi + Lines in Motion + Evolves Into = contenuto sufficiente |
| "Go Deeper" sembra un upsell | Stile soft, nessun lucchetto, nessun prezzo. E' un invito, non una barriera |
| Utente non capisce che c'e' altro sotto | Il testo "Explore the classical Wilhelm text" e' esplicito |

---

## Decisioni Prese

1. **"Go Deeper" sempre visibile o solo se non ha Oracle?** DA DECIDERE — sono cose diverse (Wilhelm vs AI interpretation) ma la coesistenza dei due potrebbe creare confusione. Rimandiamo a quando vediamo il layout reale.

2. **Preference "always show deep"?** SI' — toggle nei Settings. L'esperto lo attiva una volta e vede sempre il testo classico espanso.

3. **Browse screen: stessa logica Preview/Deep?** NO — nel Browse il testo classico e' SEMPRE visibile. L'utente e' in modalita' esplorazione/studio, non in lettura personale. Il Browse e' il territorio dell'esperto.
