/**
 * CastingScreen - Standalone full-screen casting flow
 * Used when navigating directly to casting (e.g. from FriendAffinity CTA)
 * without going through the Cast tab.
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../types/navigation';
import { CastingFlow, type CastingResult } from '../../components/casting/CastingFlow';
import { getHexagramFullData } from '../../lib/hexagram-loader';
import { saveReading } from '../../lib/storage';
import { updateWidgetData } from '../../lib/widget-data';
import { ProfileService } from '../../services/ProfileService';
import { logger } from '../../utils/logger';
import { haptics } from '../../design/haptics';

export default function CastingScreen() {
  const navigation = useNavigation<RootStackNavigationProp>();

  const handleComplete = async (result: CastingResult) => {
    const hexagram = await getHexagramFullData(result.hexagramNumber);

    if (!hexagram) {
      logger.error('Failed to load hexagram data');
      haptics.error();
      navigation.goBack();
      return;
    }

    const readingId = Date.now().toString();

    const reading = {
      id: readingId,
      timestamp: Date.now(),
      hexagramNumber: result.hexagramNumber,
      hexagramName: hexagram.name,
      hexagramChinese: hexagram.chinese,
      lines: result.lines,
      changingLines: result.changingLines,
      futureHexagram: result.futureHexagram,
      method: 'coin' as const,
      judgment: hexagram.judgment,
      question: result.question,
    };

    await saveReading(reading);
    await updateWidgetData(reading);

    ProfileService.updateLastHexagram(
      result.hexagramNumber,
      hexagram.name,
      hexagram.chinese,
      hexagram.symbol
    ).catch(err => logger.error('Profile hexagram update failed:', err));

    navigation.replace('ReadingDetail', {
      readingId,
      hexagramNumber: result.hexagramNumber,
      changingLines: result.changingLines,
      futureHexagram: result.futureHexagram,
      lines: result.lines,
      question: result.question,
    });
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <CastingFlow onComplete={handleComplete} onCancel={handleCancel} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
});
