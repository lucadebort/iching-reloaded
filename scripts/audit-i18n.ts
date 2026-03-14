#!/usr/bin/env npx tsx
/**
 * i18n Audit Script
 *
 * Compares all locale files against EN (source of truth).
 * Reports missing and extra keys per locale.
 *
 * Usage:
 *   npx tsx scripts/audit-i18n.ts
 *   npx tsx scripts/audit-i18n.ts --verbose   # also prints all keys
 */

import { en } from '../src/i18n/locales/en';
import { it } from '../src/i18n/locales/it';

// Add new locales here when they're created:
const LOCALES: Record<string, Record<string, any>> = { it };

function flattenKeys(obj: Record<string, any>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
      keys.push(...flattenKeys(v, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys;
}

const verbose = process.argv.includes('--verbose');
const enKeys = new Set(flattenKeys(en));
let allGood = true;

console.log(`\n  EN (source): ${enKeys.size} keys\n`);

for (const [locale, data] of Object.entries(LOCALES)) {
  const localeKeys = new Set(flattenKeys(data));
  const missing = [...enKeys].filter(k => !localeKeys.has(k)).sort();
  const extra = [...localeKeys].filter(k => !enKeys.has(k)).sort();

  const status = missing.length === 0 && extra.length === 0 ? '\u2705' : '\u274C';
  console.log(`  ${status} ${locale.toUpperCase()}: ${localeKeys.size} keys | missing: ${missing.length} | extra: ${extra.length}`);

  if (missing.length > 0) {
    allGood = false;
    console.log(`\n     MISSING in ${locale.toUpperCase()}:`);
    missing.forEach(k => console.log(`       - ${k}`));
  }
  if (extra.length > 0) {
    allGood = false;
    console.log(`\n     EXTRA in ${locale.toUpperCase()}:`);
    extra.forEach(k => console.log(`       + ${k}`));
  }
  console.log('');
}

if (allGood) {
  console.log('  All locales in sync.\n');
} else {
  console.log('  Some locales need attention.\n');
  process.exit(1);
}
