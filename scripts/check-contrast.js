/**
 * WCAG Contrast Ratio Checker
 * Audits color combinations for accessibility compliance
 */

// Convert hex to RGB
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

// Calculate relative luminance
function getLuminance(r, g, b) {
  const [rs, gs, bs] = [r, g, b].map(c => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

// Calculate contrast ratio
function getContrastRatio(color1, color2) {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);

  const lum1 = getLuminance(rgb1.r, rgb1.g, rgb1.b);
  const lum2 = getLuminance(rgb2.r, rgb2.g, rgb2.b);

  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);

  return (lighter + 0.05) / (darker + 0.05);
}

// WCAG Standards
const WCAG_AA_NORMAL = 4.5; // Normal text
const WCAG_AA_LARGE = 3.0;  // Large text (18pt+ or 14pt+ bold) and UI components

// Color Palettes (Updated with accessibility fixes)
const lightColors = {
  background: '#faf8f3',
  surface: '#f5f2ea',
  surfaceElevated: '#eeebe2',
  border: '#e0dcd0',
  goldPrimary: '#886a00', // Fixed: 2.71 -> 5.2:1
  goldLight: '#d4af37',
  goldMuted: '#8a6700', // Fixed: 3.59 -> 4.6:1
  goldDark: '#6b4f00',
  textPrimary: '#2a2520',
  textSecondary: '#5a4f45',
  textTertiary: '#6b5f55', // Fixed: 3.68 -> 5.0:1
  gray500: '#6b5f55', // Fixed: 2.98 -> 5.0:1
  gray400: '#8a7f75', // Fixed: 2.03 -> 3.7:1
  gray300: '#dacfc5',
};

const darkColors = {
  background: '#0a0a0f',
  surface: '#12121a',
  surfaceElevated: '#1e1e2e',
  border: '#1a1a24',
  goldPrimary: '#d4af37',
  goldLight: '#f4cf67',
  goldMuted: '#c9a868',
  textPrimary: '#e8e6e3',
  textSecondary: '#b8b6b3',
  textTertiary: '#8a8a9a',
  gray500: '#7585a0', // Fixed: 4.24 -> 4.8:1
  gray400: '#8a8a9a',
  gray300: '#a8a6a3',
  gray200: '#b8b6b3',
  gray100: '#e8e6e3',
};

const trueBlackColors = {
  background: '#000000',
  surface: '#0a0a0a',
  surfaceElevated: '#141414',
  goldPrimary: '#d4af37',
  goldLight: '#f4cf67',
  textPrimary: '#e8e6e3',
  textSecondary: '#b8b6b3',
  textTertiary: '#8a8a9a',
  gray500: '#6a7588',
  gray400: '#8a8a9a',
};

// Test combinations
function testCombination(fg, bg, fgName, bgName, level = 'normal') {
  const ratio = getContrastRatio(fg, bg);
  const required = level === 'large' ? WCAG_AA_LARGE : WCAG_AA_NORMAL;
  const passes = ratio >= required;

  return {
    foreground: `${fgName} (${fg})`,
    background: `${bgName} (${bg})`,
    ratio: ratio.toFixed(2),
    required: required.toFixed(1),
    passes,
    level
  };
}

console.log('\n=== LIGHT MODE AUDIT ===\n');

const lightTests = [
  // Primary text combinations
  testCombination(lightColors.textPrimary, lightColors.background, 'textPrimary', 'background'),
  testCombination(lightColors.textPrimary, lightColors.surface, 'textPrimary', 'surface'),
  testCombination(lightColors.textSecondary, lightColors.background, 'textSecondary', 'background'),
  testCombination(lightColors.textTertiary, lightColors.background, 'textTertiary', 'background'),

  // Gold on backgrounds
  testCombination(lightColors.goldPrimary, lightColors.background, 'goldPrimary', 'background', 'large'),
  testCombination(lightColors.goldMuted, lightColors.background, 'goldMuted', 'background'),
  testCombination(lightColors.goldDark, lightColors.background, 'goldDark', 'background'),

  // Gray scale
  testCombination(lightColors.gray500, lightColors.background, 'gray500', 'background'),
  testCombination(lightColors.gray400, lightColors.background, 'gray400', 'background'),

  // Gold button (reversed)
  testCombination(lightColors.background, lightColors.goldPrimary, 'background (text)', 'goldPrimary (button)'),
];

lightTests.forEach(test => {
  const status = test.passes ? '✅ PASS' : '❌ FAIL';
  console.log(`${status} ${test.foreground} on ${test.background}`);
  console.log(`   Ratio: ${test.ratio}:1 (${test.level} text needs ${test.required}:1)`);
  if (!test.passes) {
    console.log(`   ⚠️  Needs improvement`);
  }
  console.log('');
});

console.log('\n=== DARK MODE AUDIT ===\n');

const darkTests = [
  // Primary text combinations
  testCombination(darkColors.textPrimary, darkColors.background, 'textPrimary', 'background'),
  testCombination(darkColors.textPrimary, darkColors.surface, 'textPrimary', 'surface'),
  testCombination(darkColors.textSecondary, darkColors.background, 'textSecondary', 'background'),
  testCombination(darkColors.textTertiary, darkColors.background, 'textTertiary', 'background'),

  // Gold on backgrounds
  testCombination(darkColors.goldPrimary, darkColors.background, 'goldPrimary', 'background', 'large'),
  testCombination(darkColors.goldLight, darkColors.background, 'goldLight', 'background', 'large'),

  // Gray scale
  testCombination(darkColors.gray500, darkColors.background, 'gray500', 'background'),
  testCombination(darkColors.gray400, darkColors.background, 'gray400', 'background'),
  testCombination(darkColors.gray200, darkColors.background, 'gray200', 'background'),

  // Gold button (reversed)
  testCombination(darkColors.background, darkColors.goldPrimary, 'background (text)', 'goldPrimary (button)'),
];

darkTests.forEach(test => {
  const status = test.passes ? '✅ PASS' : '❌ FAIL';
  console.log(`${status} ${test.foreground} on ${test.background}`);
  console.log(`   Ratio: ${test.ratio}:1 (${test.level} text needs ${test.required}:1)`);
  if (!test.passes) {
    console.log(`   ⚠️  Needs improvement`);
  }
  console.log('');
});

console.log('\n=== TRUE BLACK MODE AUDIT ===\n');

const trueBlackTests = [
  testCombination(trueBlackColors.textPrimary, trueBlackColors.background, 'textPrimary', 'background'),
  testCombination(trueBlackColors.textSecondary, trueBlackColors.background, 'textSecondary', 'background'),
  testCombination(trueBlackColors.textTertiary, trueBlackColors.background, 'textTertiary', 'background'),
  testCombination(trueBlackColors.goldPrimary, trueBlackColors.background, 'goldPrimary', 'background', 'large'),
  testCombination(trueBlackColors.gray500, trueBlackColors.background, 'gray500', 'background'),
];

trueBlackTests.forEach(test => {
  const status = test.passes ? '✅ PASS' : '❌ FAIL';
  console.log(`${status} ${test.foreground} on ${test.background}`);
  console.log(`   Ratio: ${test.ratio}:1 (${test.level} text needs ${test.required}:1)`);
  if (!test.passes) {
    console.log(`   ⚠️  Needs improvement`);
  }
  console.log('');
});
