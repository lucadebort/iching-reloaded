/**
 * UsernameSetupScreen — Choose your name among the seekers
 * Modal screen for setting a unique username
 */

import React, { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Keyboard,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { RootStackNavigationProp } from '../../types/navigation';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { validateUsername } from '../../utils/validation';
import { ProfileService } from '../../services/ProfileService';
import { haptics } from '../../design/haptics';
import { useTranslation } from 'react-i18next';

type AvailabilityState = 'idle' | 'checking' | 'available' | 'taken' | 'invalid';

export default function UsernameSetupScreen() {
  const navigation = useNavigation<RootStackNavigationProp>();
  const { theme } = useTheme();
  const { setUsername: saveUsername, user } = useAuth();
  const { t } = useTranslation();

  const [username, setUsername] = useState('');
  const [availability, setAvailability] = useState<AvailabilityState>('idle');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<TextInput>(null);

  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(theme), [theme]);

  // Auto-focus input
  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 400);
    return () => clearTimeout(timer);
  }, []);

  // Track keyboard height to lift the button above it
  useEffect(() => {
    const show = Keyboard.addListener('keyboardWillShow', e => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hide = Keyboard.addListener('keyboardWillHide', () => {
      setKeyboardHeight(0);
    });
    return () => { show.remove(); hide.remove(); };
  }, []);

  const checkAvailability = useCallback(async (value: string) => {
    const validation = validateUsername(value);
    if (!validation.isValid) {
      setAvailability('invalid');
      setValidationError(validation.error || null);
      return;
    }

    setValidationError(null);
    setAvailability('checking');

    const isAvailable = await ProfileService.checkUsernameAvailability(value);
    // Only update if this is still the current value
    setUsername(prev => {
      if (prev === value) {
        setAvailability(isAvailable ? 'available' : 'taken');
      }
      return prev;
    });
  }, []);

  const handleChangeText = useCallback((text: string) => {
    // Strip spaces and special chars as they type
    const cleaned = text.replace(/[^a-zA-Z0-9_]/g, '');
    setUsername(cleaned);
    setSaveError(null);

    if (!cleaned) {
      setAvailability('idle');
      setValidationError(null);
      return;
    }

    // Debounce availability check
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => checkAvailability(cleaned), 500);
  }, [checkAvailability]);

  const handleSave = async () => {
    if (availability !== 'available' || isSaving) return;

    haptics.selection();
    setIsSaving(true);
    setSaveError(null);

    const result = await saveUsername(username);

    if (result.success) {
      haptics.success();
      navigation.goBack();
    } else {
      haptics.error();
      setSaveError(result.error || t('usernameSetup.failedToSave'));
      setIsSaving(false);
    }
  };

  const handleSkip = () => {
    haptics.selection();
    navigation.goBack();
  };

  const statusIcon = (() => {
    switch (availability) {
      case 'checking': return null;
      case 'available': return '✓';
      case 'taken': return '✗';
      case 'invalid': return '✗';
      default: return null;
    }
  })();

  const statusColor = (() => {
    switch (availability) {
      case 'available': return theme.colors.goldPrimary;
      case 'taken':
      case 'invalid': return theme.colors.error;
      default: return theme.colors.textTertiary;
    }
  })();

  const statusMessage = (() => {
    if (availability === 'taken') return t('usernameSetup.taken');
    if (availability === 'invalid' && validationError) return validationError;
    if (availability === 'available') return t('usernameSetup.available');
    return null;
  })();

  const canSave = availability === 'available' && !isSaving;

  const bottomPadding = keyboardHeight > 0
    ? keyboardHeight + theme.spacing.compact
    : Math.max(insets.bottom, theme.spacing.relaxed);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
          <Text style={styles.skipText}>{t('usernameSetup.later')}</Text>
        </TouchableOpacity>
      </View>

      {/* Content — centered in remaining space */}
      <View style={styles.content}>
        <Text style={styles.title}>{t('usernameSetup.title')}</Text>
        <Text style={styles.subtitle}>
          {t('usernameSetup.subtitle')}
        </Text>

        {/* Input */}
        <View style={styles.inputContainer}>
          <Text style={styles.atSign}>@</Text>
          <TextInput
            ref={inputRef}
            style={styles.input}
            value={username}
            onChangeText={handleChangeText}
            placeholder={t('usernameSetup.placeholder')}
            placeholderTextColor={theme.colors.textTertiary}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
            maxLength={20}
            returnKeyType="done"
            onSubmitEditing={handleSave}
          />
          {availability === 'checking' ? (
            <ActivityIndicator size="small" color={theme.colors.goldMuted} />
          ) : statusIcon ? (
            <Text style={[styles.statusIcon, { color: statusColor }]}>
              {statusIcon}
            </Text>
          ) : null}
        </View>

        {/* Status message */}
        {statusMessage && (
          <Text style={[styles.statusMessage, { color: statusColor }]}>
            {statusMessage}
          </Text>
        )}

        {/* Save error */}
        {saveError && (
          <Text style={[styles.statusMessage, { color: theme.colors.error }]}>
            {saveError}
          </Text>
        )}
      </View>

      {/* Button — fixed at bottom, lifts above keyboard */}
      <View style={[styles.bottom, { paddingBottom: bottomPadding }]}>
        <TouchableOpacity
          style={[styles.button, !canSave && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={!canSave}
          activeOpacity={0.7}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color={theme.colors.background} />
          ) : (
            <Text style={[styles.buttonText, !canSave && styles.buttonTextDisabled]}>
              {t('usernameSetup.begin')}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      paddingHorizontal: theme.spacing.default,
      paddingTop: theme.spacing.compact,
    },
    skipButton: {
      padding: theme.spacing.compact,
    },
    skipText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      color: theme.colors.textTertiary,
    },
    content: {
      flex: 1,
      justifyContent: 'center',
      paddingHorizontal: theme.spacing.loose,
    },
    title: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: theme.typography.fontSize.headlineM,
      fontWeight: theme.typography.fontWeight.light,
      color: theme.colors.textPrimary,
      textAlign: 'center',
      marginBottom: theme.spacing.compact,
    },
    subtitle: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      marginBottom: theme.spacing.spacious,
      lineHeight: theme.typography.fontSize.bodyM * theme.typography.lineHeight.relaxed,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.medium,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingHorizontal: theme.spacing.default,
      height: 56,
    },
    atSign: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyL,
      color: theme.colors.goldMuted,
      marginRight: theme.spacing.tight,
    },
    input: {
      flex: 1,
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyL,
      color: theme.colors.textPrimary,
      padding: 0,
    },
    statusIcon: {
      fontSize: theme.typography.fontSize.bodyL,
      fontWeight: theme.typography.fontWeight.bold,
      marginLeft: theme.spacing.compact,
    },
    statusMessage: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyS,
      marginTop: theme.spacing.compact,
      textAlign: 'center',
    },
    bottom: {
      paddingHorizontal: theme.spacing.loose,
      paddingTop: theme.spacing.compact,
    },
    button: {
      backgroundColor: theme.colors.goldPrimary,
      borderRadius: theme.radius.medium,
      height: 56,
      justifyContent: 'center',
      alignItems: 'center',
    },
    buttonDisabled: {
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    buttonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyL,
      fontWeight: theme.typography.fontWeight.semibold,
      color: theme.colors.background,
    },
    buttonTextDisabled: {
      color: theme.colors.textTertiary,
    },
  });
