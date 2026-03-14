/**
 * Gate IV — The Way of Change (Transformations)
 * The heart of the I Ching.
 */

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { GateScreen, type GateActivity } from '../GateScreen';
import { useTheme } from '../../../contexts/ThemeContext';

export default function GateChangeScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();

  const activities: GateActivity[] = useMemo(() => [
    {
      id: 'transformation-game',
      title: t('learning.transformationGameTitle'),
      description: t('learning.transformationGameDesc'),
      route: 'TransformationGame',
    },
    {
      id: 'line-positions',
      title: t('learning.linePositionsTitle'),
      description: t('learning.linePositionsDesc'),
      route: 'LinePositions',
    },
    {
      id: 'casting-method',
      title: t('learning.castingMethodTitle'),
      description: t('learning.castingMethodDesc'),
      route: 'CastingMethodLesson',
    },
    {
      id: 'art-of-asking',
      title: t('learning.artOfAskingTitle'),
      description: t('learning.artOfAskingDesc'),
      route: 'ArtOfAsking',
    },
    {
      id: 'reading-simulator',
      title: t('learning.readingSimulatorTitle'),
      description: t('learning.readingSimulatorDesc'),
      route: 'ReadingSimulator',
    },
  ], [t]);

  return (
    <GateScreen
      gateId={4}
      numeral="IV"
      title={t('learning.gate4Title')}
      subtitle={t('learning.gate4Subtitle')}
      intro={t('learning.gate4Intro')}
      accentColor={theme.colors.etherealViolet}
      activities={activities}
    />
  );
}
