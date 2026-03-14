import { TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { haptics } from '../../design/haptics';
import { ProfileAvatar } from '../profile/ProfileAvatar';

type RootStackParamList = {
  MainTabs: undefined;
  Profile: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export function ProfileButton() {
  const { t } = useTranslation();
  const { theme: dynamicTheme } = useTheme();
  const navigation = useNavigation<NavigationProp>();

  const handlePress = () => {
    haptics.selection();
    navigation.navigate('Profile');
  };

  const styles = createStyles(dynamicTheme);

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={handlePress}
      activeOpacity={0.7}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      accessibilityRole="button"
      accessibilityLabel={t('accessibility.openProfile')}
    >
      <ProfileAvatar size="mini" editable={false} />
    </TouchableOpacity>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  button: {
    width: theme.touchTarget.min,
    height: theme.touchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    // Prevent layout shifts during icon render
    overflow: 'hidden',
  },
});
