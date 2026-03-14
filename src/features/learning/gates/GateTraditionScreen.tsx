/**
 * Gate V — The Living Tradition (History & Philosophy)
 * Always accessible — cultural content.
 */

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { GateScreen, type GateActivity } from '../GateScreen';
import { useTheme } from '../../../contexts/ThemeContext';

export default function GateTraditionScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();

  const activities: GateActivity[] = useMemo(() => [
    {
      id: 'timeline',
      title: t('learning.timelineTitle'),
      description: t('learning.timelineDesc'),
      route: 'Timeline',
    },
    {
      id: 'sages',
      title: t('learning.sagesTitle'),
      description: t('learning.sagesDesc'),
      route: 'Sages',
    },
    {
      id: 'schools-of-thought',
      title: t('learning.schoolsOfThoughtTitle'),
      description: t('learning.schoolsOfThoughtDesc'),
      route: 'SchoolsOfThought',
    },
  ], [t]);

  return (
    <GateScreen
      gateId={5}
      numeral="V"
      title={t('learning.gate5Title')}
      subtitle={t('learning.gate5Subtitle')}
      intro={t('learning.gate5Intro')}
      accentColor={theme.colors.goldDark}
      activities={activities}
      allUnlocked
    />
  );
}
