/**
 * Hexagram Summaries - Lightweight metadata
 * Only 5KB - used for listings and navigation
 * Full data is lazy-loaded on demand
 */

export interface HexagramSummary {
  number: number;
  symbol: string;
  chinese: string;
  pinyin: string;
  name: string;
}

export const hexagramSummaries: { [key: number]: HexagramSummary } = {
  1: { number: 1, symbol: '䷀', chinese: '乾', pinyin: 'Qián', name: 'The Creative' },
  2: { number: 2, symbol: '䷁', chinese: '坤', pinyin: 'Kūn', name: 'The Receptive' },
  3: { number: 3, symbol: '䷂', chinese: '屯', pinyin: 'Zhūn', name: 'Difficulty at the Beginning' },
  4: { number: 4, symbol: '䷃', chinese: '蒙', pinyin: 'Méng', name: 'Youthful Folly' },
  5: { number: 5, symbol: '䷄', chinese: '需', pinyin: 'Xū', name: 'Waiting' },
  6: { number: 6, symbol: '䷅', chinese: '訟', pinyin: 'Sòng', name: 'Conflict' },
  7: { number: 7, symbol: '䷆', chinese: '師', pinyin: 'Shī', name: 'The Army' },
  8: { number: 8, symbol: '䷇', chinese: '比', pinyin: 'Bǐ', name: 'Holding Together' },
  9: { number: 9, symbol: '䷈', chinese: '小畜', pinyin: 'Xiǎo Chù', name: 'The Taming Power of the Small' },
  10: { number: 10, symbol: '䷉', chinese: '履', pinyin: 'Lǚ', name: 'Treading' },
  11: { number: 11, symbol: '䷊', chinese: '泰', pinyin: 'Tài', name: 'Peace' },
  12: { number: 12, symbol: '䷋', chinese: '否', pinyin: 'Pǐ', name: 'Standstill' },
  13: { number: 13, symbol: '䷌', chinese: '同人', pinyin: 'Tóng Rén', name: 'Fellowship with Men' },
  14: { number: 14, symbol: '䷍', chinese: '大有', pinyin: 'Dà Yǒu', name: 'Possession in Great Measure' },
  15: { number: 15, symbol: '䷎', chinese: '謙', pinyin: 'Qiān', name: 'Modesty' },
  16: { number: 16, symbol: '䷏', chinese: '豫', pinyin: 'Yù', name: 'Enthusiasm' },
  17: { number: 17, symbol: '䷐', chinese: '隨', pinyin: 'Suí', name: 'Following' },
  18: { number: 18, symbol: '䷑', chinese: '蠱', pinyin: 'Gǔ', name: 'Work on what has been spoiled' },
  19: { number: 19, symbol: '䷒', chinese: '臨', pinyin: 'Lín', name: 'Approach' },
  20: { number: 20, symbol: '䷓', chinese: '觀', pinyin: 'Guān', name: 'Contemplation' },
  21: { number: 21, symbol: '䷔', chinese: '噬嗑', pinyin: 'Shì Hé', name: 'Biting Through' },
  22: { number: 22, symbol: '䷕', chinese: '賁', pinyin: 'Bì', name: 'Grace' },
  23: { number: 23, symbol: '䷖', chinese: '剝', pinyin: 'Bō', name: 'Splitting Apart' },
  24: { number: 24, symbol: '䷗', chinese: '復', pinyin: 'Fù', name: 'Return' },
  25: { number: 25, symbol: '䷘', chinese: '無妄', pinyin: 'Wú Wàng', name: 'Innocence' },
  26: { number: 26, symbol: '䷙', chinese: '大畜', pinyin: 'Dà Chù', name: 'The Taming Power of the Great' },
  27: { number: 27, symbol: '䷚', chinese: '頤', pinyin: 'Yí', name: 'Nourishment' },
  28: { number: 28, symbol: '䷛', chinese: '大過', pinyin: 'Dà Guò', name: 'Preponderance of the Great' },
  29: { number: 29, symbol: '䷜', chinese: '坎', pinyin: 'Kǎn', name: 'The Abysmal' },
  30: { number: 30, symbol: '䷝', chinese: '離', pinyin: 'Lí', name: 'The Clinging' },
  31: { number: 31, symbol: '䷞', chinese: '咸', pinyin: 'Xián', name: 'Wooing' },
  32: { number: 32, symbol: '䷟', chinese: '恆', pinyin: 'Héng', name: 'Duration' },
  33: { number: 33, symbol: '䷠', chinese: '遯', pinyin: 'Dùn', name: 'Retreat' },
  34: { number: 34, symbol: '䷡', chinese: '大壯', pinyin: 'Dà Zhuàng', name: 'The Power of the Great' },
  35: { number: 35, symbol: '䷢', chinese: '晉', pinyin: 'Jìn', name: 'Progress' },
  36: { number: 36, symbol: '䷣', chinese: '明夷', pinyin: 'Míng Yí', name: 'Darkening of the Light' },
  37: { number: 37, symbol: '䷤', chinese: '家人', pinyin: 'Jiā Rén', name: 'The Family' },
  38: { number: 38, symbol: '䷥', chinese: '睽', pinyin: 'Kuí', name: 'Opposition' },
  39: { number: 39, symbol: '䷦', chinese: '蹇', pinyin: 'Jiǎn', name: 'Obstruction' },
  40: { number: 40, symbol: '䷧', chinese: '解', pinyin: 'Xiè', name: 'Deliverance' },
  41: { number: 41, symbol: '䷨', chinese: '損', pinyin: 'Sǔn', name: 'Decrease' },
  42: { number: 42, symbol: '䷩', chinese: '益', pinyin: 'Yì', name: 'Increase' },
  43: { number: 43, symbol: '䷪', chinese: '夬', pinyin: 'Guài', name: 'Breakthrough' },
  44: { number: 44, symbol: '䷫', chinese: '姤', pinyin: 'Gòu', name: 'Coming to Meet' },
  45: { number: 45, symbol: '䷬', chinese: '萃', pinyin: 'Cuì', name: 'Gathering Together' },
  46: { number: 46, symbol: '䷭', chinese: '升', pinyin: 'Shēng', name: 'Pushing Upward' },
  47: { number: 47, symbol: '䷮', chinese: '困', pinyin: 'Kùn', name: 'Oppression' },
  48: { number: 48, symbol: '䷯', chinese: '井', pinyin: 'Jǐng', name: 'The Well' },
  49: { number: 49, symbol: '䷰', chinese: '革', pinyin: 'Gé', name: 'Revolution' },
  50: { number: 50, symbol: '䷱', chinese: '鼎', pinyin: 'Dǐng', name: 'The Cauldron' },
  51: { number: 51, symbol: '䷲', chinese: '震', pinyin: 'Zhèn', name: 'Shock' },
  52: { number: 52, symbol: '䷳', chinese: '艮', pinyin: 'Gèn', name: 'Keeping Still' },
  53: { number: 53, symbol: '䷴', chinese: '漸', pinyin: 'Jiàn', name: 'Development' },
  54: { number: 54, symbol: '䷵', chinese: '歸妹', pinyin: 'Guī Mèi', name: 'The Marrying Maiden' },
  55: { number: 55, symbol: '䷶', chinese: '豐', pinyin: 'Fēng', name: 'Abundance' },
  56: { number: 56, symbol: '䷷', chinese: '旅', pinyin: 'Lǚ', name: 'The Wanderer' },
  57: { number: 57, symbol: '䷸', chinese: '巽', pinyin: 'Xùn', name: 'The Gentle' },
  58: { number: 58, symbol: '䷹', chinese: '兌', pinyin: 'Duì', name: 'The Joyous' },
  59: { number: 59, symbol: '䷺', chinese: '渙', pinyin: 'Huàn', name: 'Dispersion' },
  60: { number: 60, symbol: '䷻', chinese: '節', pinyin: 'Jié', name: 'Limitation' },
  61: { number: 61, symbol: '䷼', chinese: '中孚', pinyin: 'Zhōng Fú', name: 'Inner Truth' },
  62: { number: 62, symbol: '䷽', chinese: '小過', pinyin: 'Xiǎo Guò', name: 'Preponderance of the Small' },
  63: { number: 63, symbol: '䷾', chinese: '既濟', pinyin: 'Jì Jì', name: 'After Completion' },
  64: { number: 64, symbol: '䷿', chinese: '未濟', pinyin: 'Wèi Jì', name: 'Before Completion' },
};
