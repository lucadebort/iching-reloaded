/**
 * Gate III — The Sixty-Four (Hexagrams)
 * The language of change.
 */

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { GateScreen, type GateActivity } from '../GateScreen';
import { useTheme } from '../../../contexts/ThemeContext';

export default function GateHexagramsScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();

  const activities: GateActivity[] = useMemo(() => [
    {
      id: 'daily-hexagram',
      title: t('learning.dailyHexagramTitle'),
      description: t('learning.dailyHexagramDesc'),
      route: 'DailyHexagram',
    },
    {
      id: 'name-hexagram',
      title: t('learning.nameHexagramTitle'),
      description: t('learning.nameHexagramDesc'),
      route: 'NameThatHexagram',
    },
    {
      id: 'hexagram-anatomy',
      title: t('learning.hexagramAnatomyTitle'),
      description: t('learning.hexagramAnatomyDesc'),
      route: 'HexagramAnatomy',
    },
    {
      id: 'hexagram-pairs',
      title: t('learning.hexagramPairsTitle'),
      description: t('learning.hexagramPairsDesc'),
      route: 'HexagramPairs',
    },
    {
      id: 'reading-text',
      title: t('learning.readingTheTextTitle'),
      description: t('learning.readingTheTextDesc'),
      route: 'ReadingTheText',
    },
  ], [t]);

  return (
    <GateScreen
      gateId={3}
      numeral="III"
      title={t('learning.gate3Title')}
      subtitle={t('learning.gate3Subtitle')}
      intro={t('learning.gate3Intro')}
      accentColor={theme.colors.etherealIndigo}
      activities={activities}
    />
  );
}
