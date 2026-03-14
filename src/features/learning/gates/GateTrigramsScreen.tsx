/**
 * Gate II — The Eight Symbols (Trigrams)
 * The alphabet of change.
 */

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { GateScreen, type GateActivity } from '../GateScreen';
import { useTheme } from '../../../contexts/ThemeContext';

export default function GateTrigramsScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();

  const activities: GateActivity[] = useMemo(() => [
    {
      id: 'study-trigrams',
      title: t('learning.studyTrigramsTitle'),
      description: t('learning.studyTrigramsDesc'),
      route: 'TrigramLesson' as any,
    },
    {
      id: 'draw-trigram',
      title: t('learning.drawTrigramTitle'),
      description: t('learning.drawTrigramDesc'),
      route: 'TrigramDrawingPractice',
    },
    {
      id: 'trigram-match',
      title: t('learning.trigramMatchTitle'),
      description: t('learning.trigramMatchDesc'),
      route: 'TrigramMatch',
    },
    {
      id: 'trigram-flashcards',
      title: t('learning.trigramFlashcardsTitle'),
      description: t('learning.trigramFlashcardsDesc'),
      route: 'TrigramPractice',
    },
    {
      id: 'combinator',
      title: t('learning.combinatorTitle'),
      description: t('learning.combinatorDesc'),
      route: 'HexagramCombinator',
      alwaysUnlocked: true,
    },
  ], [t]);

  return (
    <GateScreen
      gateId={2}
      numeral="II"
      title={t('learning.gate2Title')}
      subtitle={t('learning.gate2Subtitle')}
      intro={t('learning.gate2Intro')}
      accentColor={theme.colors.goldMuted}
      activities={activities}
    />
  );
}
