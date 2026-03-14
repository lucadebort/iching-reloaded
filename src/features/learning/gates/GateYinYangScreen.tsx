/**
 * Gate I — The Dual Nature (Yin & Yang)
 * Where all understanding begins.
 */

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { GateScreen, type GateActivity } from '../GateScreen';
import { useTheme } from '../../../contexts/ThemeContext';

export default function GateYinYangScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();

  const activities: GateActivity[] = useMemo(() => [
    {
      id: 'two-forces',
      title: t('learning.twoForcesTitle'),
      description: t('learning.twoForcesDesc'),
      route: 'YinYangLesson',
    },
    {
      id: 'balance',
      title: t('learning.balanceTitle'),
      description: t('learning.balanceDesc'),
      route: 'BalanceGame',
    },
    {
      id: 'the-lines',
      title: t('learning.theLinesTitle'),
      description: t('learning.theLinesDesc'),
      route: 'TheLines',
    },
  ], [t]);

  return (
    <GateScreen
      gateId={1}
      numeral="I"
      title={t('learning.gate1Title')}
      subtitle={t('learning.gate1Subtitle')}
      intro={t('learning.gate1Intro')}
      accentColor={theme.colors.goldPrimary}
      activities={activities}
    />
  );
}
