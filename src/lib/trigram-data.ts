export interface TrigramInfo {
  name: string;
  chinese: string;
  element: string;
  attribute: string;
  image: string;
  family: string;
  direction: string;
  season: string;
  meaning: string;
}

export const trigramData: { [key: string]: TrigramInfo } = {
  '111': {
    name: 'Qian',
    chinese: '乾',
    element: 'Heaven',
    attribute: 'The Creative, Strong',
    image: 'Heaven',
    family: 'Father',
    direction: 'Northwest',
    season: 'Late Autumn',
    meaning: 'Pure yang energy. Strength, creativity, persistence, initiation. The force of heaven moving through all things. Leadership, spiritual power, untiring action.'
  },
  '000': {
    name: 'Kun',
    chinese: '坤',
    element: 'Earth',
    attribute: 'The Receptive, Yielding',
    image: 'Earth',
    family: 'Mother',
    direction: 'Southwest',
    season: 'Late Summer',
    meaning: 'Pure yin energy. Receptivity, devotion, nourishment, completion. The earth that receives and brings forth. Patience, capacity to support and nurture.'
  },
  '010': {
    name: 'Kan',
    chinese: '坎',
    element: 'Water',
    attribute: 'The Abysmal, Danger',
    image: 'Water',
    family: 'Second Son',
    direction: 'North',
    season: 'Winter',
    meaning: 'Water flowing into depths. Danger, difficulty, the unknown. The abyss that tests courage. Also represents desire, the heart, and what flows between obstacles.'
  },
  '101': {
    name: 'Li',
    chinese: '離',
    element: 'Fire',
    attribute: 'The Clinging, Clarity',
    image: 'Fire',
    family: 'Second Daughter',
    direction: 'South',
    season: 'Summer',
    meaning: 'Fire that clings and illuminates. Light, clarity, consciousness, beauty. What makes things visible and beautiful. Dependent on what it clings to, like fire needs fuel.'
  },
  '100': {
    name: 'Zhen',
    chinese: '震',
    element: 'Thunder',
    attribute: 'The Arousing, Movement',
    image: 'Thunder',
    family: 'First Son',
    direction: 'East',
    season: 'Spring',
    meaning: 'Thunder and shock. Sudden movement, initiative, awakening. The arousing force that stirs things into motion. Decisiveness, power bursting forth, the shock that brings change.'
  },
  '011': {
    name: 'Xun',
    chinese: '巽',
    element: 'Wind',
    attribute: 'The Gentle, Penetrating',
    image: 'Wind',
    family: 'First Daughter',
    direction: 'Southeast',
    season: 'Early Summer',
    meaning: 'Wind and wood. Gentle penetration, subtle influence, flexibility. The wind that enters everywhere. Gradual progress, adaptation, dispersion of what is stagnant.'
  },
  '001': {
    name: 'Gen',
    chinese: '艮',
    element: 'Mountain',
    attribute: 'Keeping Still, Stillness',
    image: 'Mountain',
    family: 'Third Son',
    direction: 'Northeast',
    season: 'Early Spring',
    meaning: 'The mountain at rest. Stillness, meditation, boundaries, stopping. The stability that comes from knowing when to pause. Inner cultivation, solitude, contemplation.'
  },
  '110': {
    name: 'Dui',
    chinese: '兌',
    element: 'Lake',
    attribute: 'The Joyous, Joy',
    image: 'Lake',
    family: 'Third Daughter',
    direction: 'West',
    season: 'Autumn',
    meaning: 'The lake that reflects and brings joy. Pleasure, satisfaction, openness, exchange. The joyous interaction between people. Communication, completion, the harvest of joy.'
  }
};

/** Map English element name → i18n key for data.trigrams.* */
export const ELEMENT_I18N_KEY: Record<string, string> = {
  Heaven: 'heaven', Earth: 'earth', Water: 'water', Fire: 'fire',
  Thunder: 'thunder', Wind: 'wind', Mountain: 'mountain', Lake: 'lake',
};

/** Map English attribute → i18n key for data.trigrams.attr* */
export const ATTR_I18N_KEY: Record<string, string> = {
  'The Creative, Strong': 'attrHeaven',
  'The Receptive, Yielding': 'attrEarth',
  'The Abysmal, Danger': 'attrWater',
  'The Clinging, Clarity': 'attrFire',
  'The Arousing, Movement': 'attrThunder',
  'The Gentle, Penetrating': 'attrWind',
  'Keeping Still, Stillness': 'attrMountain',
  'The Joyous, Joy': 'attrLake',
};

/** Map English meaning → i18n key for data.trigrams.meaning* */
export const MEANING_I18N_KEY: Record<string, string> = {
  Heaven: 'meaningHeaven', Earth: 'meaningEarth', Water: 'meaningWater', Fire: 'meaningFire',
  Thunder: 'meaningThunder', Wind: 'meaningWind', Mountain: 'meaningMountain', Lake: 'meaningLake',
};

/** Map English family → i18n key for data.trigrams.family* */
export const FAMILY_I18N_KEY: Record<string, string> = {
  Heaven: 'familyHeaven', Earth: 'familyEarth', Water: 'familyWater', Fire: 'familyFire',
  Thunder: 'familyThunder', Wind: 'familyWind', Mountain: 'familyMountain', Lake: 'familyLake',
};

/** Map English direction → i18n key for data.trigrams.dir* */
export const DIR_I18N_KEY: Record<string, string> = {
  Heaven: 'dirHeaven', Earth: 'dirEarth', Water: 'dirWater', Fire: 'dirFire',
  Thunder: 'dirThunder', Wind: 'dirWind', Mountain: 'dirMountain', Lake: 'dirLake',
};

/** Map English season → i18n key for data.trigrams.season* */
export const SEASON_I18N_KEY: Record<string, string> = {
  Heaven: 'seasonHeaven', Earth: 'seasonEarth', Water: 'seasonWater', Fire: 'seasonFire',
  Thunder: 'seasonThunder', Wind: 'seasonWind', Mountain: 'seasonMountain', Lake: 'seasonLake',
};

export function getTrigramKey(lines: boolean[]): string {
  return lines.map(l => l ? '1' : '0').join('');
}

export function getTrigramInfo(lines: boolean[]): TrigramInfo | undefined {
  const key = getTrigramKey(lines);
  return trigramData[key];
}
