/**
 * Pulse Insight Generator
 * Generates coherent, deterministic insights based on collective field data
 */

interface TrigramData {
  name: string;
  symbol: string;
  percentage: number;
  isYang?: boolean;
}

interface PulseData {
  yinYangRatio: number;
  fieldVibration: number;
  dominantTrigram: TrigramData;
  topic: string;
  timestamp: Date;
}

type PolarityState = 'strongYang' | 'strongYin' | 'balanced' | 'threshold';
type IntensityState = 'radiant' | 'active' | 'passive' | 'inert';

// Trigram nature (Yang or Yin) based on "ruling line" (minority principle)
// The polarity is determined by the minority line, not by counting lines
const TRIGRAM_NATURE: Record<string, boolean> = {
  'Heaven': true,    // Yang - Father (3 Yang lines)
  'Thunder': true,   // Yang - Eldest Son (1 Yang below, minority)
  'Water': true,     // Yang - Middle Son (1 Yang center, minority)
  'Mountain': true,  // Yang - Youngest Son (1 Yang above, minority)
  'Earth': false,    // Yin - Mother (3 Yin lines)
  'Wind': false,     // Yin - Eldest Daughter (1 Yin below, minority)
  'Fire': false,     // Yin - Middle Daughter (1 Yin center, minority)
  'Lake': false,     // Yin - Youngest Daughter (1 Yin above, minority)
};

// Part A: Atmosphere texts (16 states x 3 variants each)
const ATMOSPHERE_TEXTS = {
  strongYang_radiant: [
    "The collective field is radiating a high-frequency tension, a surge of active will,",
    "Consciousness is currently in a state of rapid expansion, an outward movement of energy,",
    "A powerful heat is permeating the global psyche, pushing for immediate manifestation,",
  ],
  strongYang_active: [
    "The field is moving with a steady, constructive force, an invitation to act,",
    "There is a clear, directional momentum in the air, a drive toward tangible progress,",
    "The collective pulse is firm and deliberate, favoring the initiation of new paths,",
  ],
  strongYang_passive: [
    "The pulse reveals a contained fire, a strength that must wait for the fog to clear,",
    "There is a latent power in the air; a vast potential is currently restricted by a heavy atmosphere,",
    "The field holds a compressed energy, a silent pressure of will seeking a path not yet open,",
  ],
  strongYang_inert: [
    "The field is charged with a frozen willpower, an intense drive that currently finds no outlet,",
    "A strange rigidity is affecting the global pulse, where the desire for action meets a total wall,",
    "The collective energy is stalled at a peak, a high-pressure stasis that demands internal work,",
  ],
  strongYin_radiant: [
    "The field is vibrating with a deep, magnetic receptivity, drawing all things toward the center,",
    "There is a swirling, emotional intensity in the air, a profound pull toward the inner world,",
    "The global pulse is surging with a dark, fertile energy, a tidal wave of collective intuition,",
  ],
  strongYin_active: [
    "The field is moving with a gentle, adaptive fluidity, favoring the path of least resistance,",
    "There is a soft, rhythmic current in the air, an invitation to yield and follow the flow,",
    "The collective psyche is breathing deeply and steadily, open to the subtle changes of the moment,",
  ],
  strongYin_passive: [
    "A profound stillness is settling over the collective field, a moment of deep incubation,",
    "The global pulse is receding into the depths, turning the world's attention toward the unseen,",
    "A heavy, fertile silence is permeating the unconscious, inviting a period of necessary rest,",
  ],
  strongYin_inert: [
    "The collective field has entered a total void, a profound state of emptiness and waiting,",
    "There is a ghostly, motionless quality to the pulse today, as if the world is holding its breath,",
    "The psyche is drifting in a dense, dark fog, where no direction can be found except inward,",
  ],
  balanced_radiant: [
    "The field is experiencing a moment of perfect, glowing symmetry, a rare point of absolute clarity,",
    "There is a brilliant, crystalline resonance in the air, where internal and external forces meet,",
    "The collective pulse is exceptionally lucid today, reflecting a harmony between heart and mind,",
  ],
  balanced_active: [
    "The global pulse is holding a delicate equilibrium, a functional alignment between action and rest,",
    "There is a balanced, walking-pace energy in the air, favoring steady adjustment over extremes,",
    "The field is vibrating with a stable harmony, allowing for a smooth transition between states,",
  ],
  balanced_passive: [
    "The field is resting in a neutral stasis, a quiet middle ground where nothing is forced,",
    "There is a pale, calm resonance in the air, a moment of pause before the next cycle begins,",
    "The collective pulse is hovering in a state of soft indifference, a waiting room of the soul,",
  ],
  balanced_inert: [
    "The resonance is currently faint and neutral, a total absence of polarized tension,",
    "The collective field is flat and still, a mirror-like surface with no wind to move it,",
    "A grey, quiet neutrality has taken over the pulse, stripping away all urgent desires,",
  ],
  threshold_radiant: [
    "A turbulent psychic weather is forming, suggesting an imminent breakthrough in global patterns,",
    "The field is charged with an electric instability, a chaotic friction that precedes a new order,",
    "The pulse is flickering with a jagged, unpredictable energy, a storm of collective transformation,",
  ],
  threshold_active: [
    "The field is tilting toward a new state, a precarious but active movement across a threshold,",
    "There is a sense of 'the first step' in the air, an unstable progress toward an unknown goal,",
    "The collective energy is shifting gears, a grinding but necessary movement into a new phase,",
  ],
  threshold_passive: [
    "There is a thin, fragile connection in the air, as if the field is mourning what it must leave behind,",
    "The pulse is trembling at the edge of a change, a delicate moment where the old is not yet gone,",
    "The field is experiencing a ghostly instability, a quiet drifting between two different worlds,",
  ],
  threshold_inert: [
    "The collective pulse is fading out, a slow dissolution of current structures into a new mist,",
    "There is a sense of ending and exhaustion in the air, a quiet crumbling of the old field,",
    "The resonance is becoming a whisper, a tired energy that must dissolve before it can reborn,",
  ],
};

// Part B: Archetype texts (8 trigrams x 3 variants each)
// Each text includes the sacred trigram symbol
const ARCHETYPE_TEXTS = {
  Heaven: [
    "where the archetype of the Creative Father (☰) demands absolute clarity and a return to original principles.",
    "as the force of Primal Persistence (☰) seeks to impose its order upon the current chaos.",
    "under the influence of the Creative Power (☰), requiring a total and uncompromising alignment of global intent.",
  ],
  Earth: [
    "inviting the world to yield like a vast valley (☷), receiving the seeds of the future without judgment.",
    "guided by the Spirit of the Mother (☷), who nourishes all things through total receptivity and patience.",
    "where the power of the Yielding Earth (☷) prevails, teaching that true strength lies in supporting the whole.",
  ],
  Thunder: [
    "triggering a sudden shock to the system (☳), an awakening that demands immediate and fresh movement.",
    "as the energy of the Arousing Thunder (☳) breaks through the crust of habit, forcing a collective rebirth.",
    "under the vibration of the Shock (☳), which startles the world out of its slumber to face a new reality.",
  ],
  Water: [
    "forcing a confrontation with the Abyssal (☵)—the deep waters where fear and hidden strength coexist.",
    "submerging the world into a cycle of emotional depth (☵), where only the sincere heart can find the way.",
    "as the current of the Dangerous Abyss (☵) flows, testing the collective's ability to remain true to itself.",
  ],
  Mountain: [
    "demanding a halt at the edge of the world (☶); the wisdom of knowing when to stop is now paramount.",
    "under the shadow of the Sacred Mountain (☶), urging the collective to consolidate its foundations in silence.",
    "where the pulse of Stillness (☶) prevails, forcing a necessary pause in the frantic rhythm of the hour.",
  ],
  Wind: [
    "spreading a subtle influence (☴) that reshapes reality through persistent and gentle penetration.",
    "as the energy of the Gentle Wood (☴) grows, proving that small, repeated actions change the world.",
    "under the breath of the Penetrating Wind (☴), which seeks out every corner of the psyche to invite change.",
  ],
  Fire: [
    "clinging to the source of light (☲), where collective awareness is being tested by the heat of its own truth.",
    "as the Splendor of the Fire (☲) illuminates the field, revealing the connections that bind all things.",
    "under the influence of the Clinging Flame (☲), reminding the world that it must have a center to truly shine.",
  ],
  Lake: [
    "reflecting a collective search for harmony (☱) and open dialogue, a ripple of shared transparency.",
    "as the Joyous energy of the Lake (☱) spreads, healing the field through the power of heartfelt expression.",
    "under the archetype of the Serene (☱), where the spirit finds its voice through celebration and openness.",
  ],
};

// Part C: Topic insights (9 topics x 3 variants each)
// Global/collective perspective - offering images and guidance for humanity
const TOPIC_INSIGHTS = {
  Relationships: [
    "The world is exploring its collective mirror: what is seen in the 'other' is but a lost fragment of the self.",
    "Humanity is called to recognize that the bridge to unity is built by acknowledging our shared shadows.",
    "This is a time to remember that all connection is a meeting of two wholes in the sacred middle.",
  ],
  Career: [
    "The global effort should not be confused with mere production; the world seeks its true vocation, not just a title.",
    "The field suggests that humanity must build on foundations that outlast the current season, avoiding the shortcut.",
    "What the collective has previously rejected is exactly what is needed to build a lasting contribution.",
  ],
  'Personal Growth': [
    "The collective path inward is not a straight line, but a spiral that eventually leads to the core of being.",
    "Humanity must honor the parts of itself that are still in the dark; they are the roots of our future light.",
    "The world is not moving toward perfection, but toward wholeness, embracing its own contradictions.",
  ],
  'Life Direction': [
    "The world must trust the compass of intuition. When the destination is obscured, only the next step is real.",
    "Humanity is creating its own path through the sheer weight of its collective walking.",
    "When the winds of destiny change, the world does not need to curse the air, but to adjust its sails.",
  ],
  'Decision Making': [
    "The collective must wait for the sediment to settle. The right choice for the world emerges from the pause.",
    "Global logic has reached its limit. The tension of opposites must be held until a third way appears.",
    "The right action for humanity is not a victory of will, but a natural surrender to the inevitable path.",
  ],
  'Inner Peace': [
    "Peace is not the absence of the storm, but the world's ability to remain centered at the eye of the cyclone.",
    "Silence is the prima materia of collective wisdom. The world should not fear the void; it is where we are found.",
    "The collective mind cannot be forced into quiet. Humanity must stop fighting the waves to let them subside.",
  ],
  Creativity: [
    "The world must let go of the intended result. True creation is a dialogue between humanity and the unknown.",
    "Collective blocks are just energy waiting for a more honest channel. The world must stop resisting its flow.",
    "Global creation requires a period of destruction. The vessel of the world must be emptied to be refilled.",
  ],
  Leadership: [
    "True authority is earned through service. The world is looking for the quiet example that others follow.",
    "Humanity's leaders must know when to yield to the collective current and when to stand like a rock.",
    "Power is the ultimate test of character. It must be used to illuminate the path, not to cast a shadow.",
  ],
  'Change & Transition': [
    "The world should not resist the ending. Every autumn is a secret preparation for a new spring.",
    "Humanity is in a sacred threshold: we are no longer who we were, but not yet who we will be.",
    "The only constant is change. By aligning with the flux, the world will find that the river knows the way.",
  ],
};

/**
 * Determine polarity state based on Yin/Yang ratio
 */
function getPolarityState(yinYangRatio: number): PolarityState {
  const yangRatio = 100 - yinYangRatio;

  if (yangRatio > 60) return 'strongYang';
  if (yinYangRatio > 60) return 'strongYin';

  // Threshold: very close to 50 (within 5% on either side)
  if (Math.abs(yangRatio - 50) <= 5) return 'threshold';

  return 'balanced';
}

/**
 * Determine intensity state based on field vibration
 */
function getIntensityState(fieldVibration: number): IntensityState {
  if (fieldVibration >= 70) return 'radiant';
  if (fieldVibration >= 50) return 'active';
  if (fieldVibration >= 35) return 'passive';
  return 'inert';
}

/**
 * Seeded random number generator using timestamp
 * Returns a number between 0 and max-1
 */
function seededRandom(seed: number, max: number): number {
  const x = Math.sin(seed) * 10000;
  return Math.floor((x - Math.floor(x)) * max);
}

/**
 * Get timestamp seed (rounded to 15 minutes)
 */
function getTimestampSeed(date: Date): number {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = Math.floor(date.getMinutes() / 15) * 15;

  // Create a unique seed from date components
  return year * 100000000 + month * 1000000 + day * 10000 + hours * 100 + minutes;
}

/**
 * Generate the complete Pulse Insight
 */
export function generatePulseInsight(data: PulseData): string {
  const polarity = getPolarityState(data.yinYangRatio);
  const intensity = getIntensityState(data.fieldVibration);
  const trigramName = data.dominantTrigram.name;
  const topic = data.topic;

  // Get timestamp seed
  const seed = getTimestampSeed(data.timestamp);

  // Select variants using seeded random
  const atmosphereKey = `${polarity}_${intensity}` as keyof typeof ATMOSPHERE_TEXTS;
  const atmosphereVariants = ATMOSPHERE_TEXTS[atmosphereKey];
  const atmosphereIndex = seededRandom(seed, atmosphereVariants.length);
  const atmosphereText = atmosphereVariants[atmosphereIndex];

  const archetypeVariants = ARCHETYPE_TEXTS[trigramName as keyof typeof ARCHETYPE_TEXTS];
  const archetypeIndex = seededRandom(seed + 1, archetypeVariants.length);
  const archetypeText = archetypeVariants[archetypeIndex];

  const topicVariants = TOPIC_INSIGHTS[topic as keyof typeof TOPIC_INSIGHTS];
  const topicIndex = seededRandom(seed + 2, topicVariants.length);
  const topicText = topicVariants[topicIndex];

  // Assemble the complete insight
  return `${atmosphereText} ${archetypeText} ${topicText}`;
}

/**
 * Generate deterministic stats based on timestamp with realistic ranges and persistence
 */
export function generateDeterministicStats(timestamp: Date) {
  const seed = getTimestampSeed(timestamp);

  // Get day seed (for daily persistence)
  const daySeed = Math.floor(timestamp.getTime() / (1000 * 60 * 60 * 24));

  // Souls count with temporal drift (280-420 range, more realistic)
  // Base count changes daily, with small 15-min variations
  const baseSouls = 280 + seededRandom(daySeed, 141);
  const drift = seededRandom(seed, 11) - 5; // -5 to +5
  const souls = Math.max(280, Math.min(420, baseSouls + drift));

  // Topics
  const topics = [
    'Relationships',
    'Career',
    'Personal Growth',
    'Life Direction',
    'Decision Making',
    'Inner Peace',
    'Creativity',
    'Leadership',
    'Change & Transition',
  ];
  const topic = topics[seededRandom(seed + 3, topics.length)];

  // Trigrams in canonical order with correct polarity based on "ruling line" (minority principle)
  const trigrams = [
    { name: 'Heaven', symbol: '☰', isYang: true },    // Father - 3 Yang lines
    { name: 'Lake', symbol: '☱', isYang: false },     // Youngest Daughter - 1 Yin above (minority)
    { name: 'Fire', symbol: '☲', isYang: false },     // Middle Daughter - 1 Yin center (minority)
    { name: 'Thunder', symbol: '☳', isYang: true },   // Eldest Son - 1 Yang below (minority)
    { name: 'Wind', symbol: '☴', isYang: false },     // Eldest Daughter - 1 Yin below (minority)
    { name: 'Water', symbol: '☵', isYang: true },     // Middle Son - 1 Yang center (minority)
    { name: 'Mountain', symbol: '☶', isYang: true },  // Youngest Son - 1 Yang above (minority)
    { name: 'Earth', symbol: '☷', isYang: false },    // Mother - 3 Yin lines
  ];

  // Choose dominant trigram (winner of the day - persists for 24h)
  const dominantIndex = seededRandom(daySeed, trigrams.length);
  const dominantTrigram = trigrams[dominantIndex];

  // Realistic quasi-uniform distribution (11-14% for all trigrams)
  // Based on statistical simulation of 500 hexagrams
  // Theoretical probability: 12.5% per trigram
  // Realistic range with natural variance: 11-14%

  const allPercentages: number[] = [];
  let totalAllocated = 0;

  // Generate percentages for first 7 trigrams (11-14% range)
  for (let i = 0; i < 7; i++) {
    // Base: 12.5% (theoretical) with variance of ±1.5%
    const basePercentage = 12.5;
    const variance = (seededRandom(seed + 5 + i, 100) / 100 - 0.5) * 3; // ±1.5%
    const percentage = Math.max(11, Math.min(14, basePercentage + variance));
    allPercentages.push(parseFloat(percentage.toFixed(1)));
    totalAllocated += allPercentages[i];
  }

  // Last trigram gets the remainder to ensure exact 100%
  allPercentages.push(parseFloat((100 - totalAllocated).toFixed(1)));

  // Build final distribution
  const trigramDistribution = trigrams.map((trigram, i) => ({
    ...trigram,
    percentage: allPercentages[i],
  }));

  // Calculate Yin/Yang ratio with realistic range (42-58%)
  // Base ratio changes daily, with small 15-min oscillations
  let baseYinRatio: number;
  if (dominantTrigram.isYang) {
    // Yang dominant: Yin should be 42-48%
    baseYinRatio = 42 + (seededRandom(daySeed + 20, 100) / 100) * 6;
  } else {
    // Yin dominant: Yin should be 52-58%
    baseYinRatio = 52 + (seededRandom(daySeed + 20, 100) / 100) * 6;
  }

  // Add small 15-min oscillation (±2%)
  const yinOscillation = (seededRandom(seed + 21, 100) / 100 - 0.5) * 4;
  const yinYangRatio = parseFloat(Math.max(40, Math.min(60, baseYinRatio + yinOscillation)).toFixed(1));

  // Field Vibration with realistic range (15-95%)
  // More weighted toward 40-60% (normal), with occasional spikes
  const vibrationBase = 50 + (seededRandom(daySeed + 22, 100) / 100 - 0.5) * 40; // 30-70 base
  const vibrationSpike = (seededRandom(seed + 23, 100) / 100 - 0.5) * 30; // ±15 spike
  const fieldVibration = parseFloat(Math.max(15, Math.min(95, vibrationBase + vibrationSpike)).toFixed(1));

  return {
    activeSouls: souls,
    popularTopic: topic,
    trigramDistribution,
    yinYangRatio,
    fieldVibration,
    dominantTrigram: trigramDistribution[dominantIndex],
    timestamp,
  };
}
