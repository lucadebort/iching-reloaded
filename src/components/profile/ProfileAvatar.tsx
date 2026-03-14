/**
 * ProfileAvatar - User avatar with theme-based tinting
 * Supports image selection and fallback to initials
 */

import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Image,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActionSheetIOS,
  Platform,
  Alert,
  Modal,
  SafeAreaView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { withOpacity } from '../../design/theme';
import { logger } from '../../utils/logger';
import { useAuth } from '../../contexts/AuthContext';
import { useAvatar } from '../../contexts/AvatarContext';
import { haptics } from '../../design/haptics';

interface ProfileAvatarProps {
  size?: 'mini' | 'small' | 'medium' | 'large' | 'custom40';
  editable?: boolean;
  onImageChange?: (uri: string | null) => void;
}

function ProfileAvatarComponent({
  size = 'medium',
  editable = false,
  onImageChange,
}: ProfileAvatarProps) {
  const { theme: dynamicTheme, mode } = useTheme();
  const { user, isAuthenticated } = useAuth();
  const { avatarUri, updateAvatar } = useAvatar();
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  // Use avatarUri from context instead of local state
  const imageUri = avatarUri;

  // Reset imageFailed when URI changes (e.g. user picks a new photo)
  useEffect(() => {
    setImageFailed(false);
  }, [avatarUri]);

  const getInitials = (): string | null => {
    if (!user?.fullName) return null;
    const parts = user.fullName.trim().split(' ');
    if (parts.length === 0 || !parts[0]) return null;
    if (parts.length === 1) return parts[0][0]?.toUpperCase() || null;
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const pickImage = async (useCamera: boolean) => {
    setIsLoading(true);
    try {
      const permission = useCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          t('profileAvatar.permissionRequired'),
          useCamera ? t('profileAvatar.permissionCamera') : t('profileAvatar.permissionLibrary')
        );
        return;
      }

      const result = useCamera
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });

      if (!result.canceled && result.assets[0]) {
        const uri = result.assets[0].uri;
        await updateAvatar(uri);
        onImageChange?.(uri);
        setShowModal(false);
      }
    } catch (error) {
      logger.error('Failed to pick image:', error);
      Alert.alert(t('profileAvatar.errorTitle'), t('profileAvatar.errorMessage'));
    } finally {
      setIsLoading(false);
    }
  };

  const removeImage = async () => {
    await updateAvatar(null);
    onImageChange?.(null);
    setShowModal(false);
  };

  const handlePress = () => {
    if (!editable) return;
    haptics.selection();

    if (imageUri) {
      // If image exists, show custom modal with big preview
      setShowModal(true);
    } else {
      // If no image, go straight to picker options
      showPickerOptions();
    }
  };

  const showPickerOptions = () => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: [t('profileAvatar.takePhoto'), t('profileAvatar.chooseFromLibrary'), t('common.cancel')],
          cancelButtonIndex: 2,
          title: t('profileAvatar.setProfilePhoto'),
        },
        (buttonIndex) => {
          if (buttonIndex === 0) pickImage(true);
          else if (buttonIndex === 1) pickImage(false);
        }
      );
    } else {
      Alert.alert(
        t('profileAvatar.setProfilePhoto'),
        undefined,
        [
          { text: t('profileAvatar.takePhoto'), onPress: () => pickImage(true) },
          { text: t('profileAvatar.chooseFromLibrary'), onPress: () => pickImage(false) },
          { text: t('common.cancel'), style: 'cancel' },
        ]
      );
    }
  };

  // Size configurations
  const sizeConfig = {
    mini: { container: 32, text: 12, icon: 16, badge: 12, badgeIcon: 8 },
    small: { container: 40, text: 16, icon: 20, badge: 16, badgeIcon: 10 },
    medium: { container: 64, text: 24, icon: 32, badge: 22, badgeIcon: 12 },
    large: { container: 96, text: 36, icon: 48, badge: 28, badgeIcon: 16 },
    custom40: { container: 40, text: 16, icon: 20, badge: 16, badgeIcon: 10 },
  };

  const config = sizeConfig[size as keyof typeof sizeConfig] || sizeConfig.medium;
  
  // Tint overlay based on theme - very subtle gold tint
  const getTintColor = () => {
    if (mode === 'light') return 'rgba(136, 106, 0, 0.22)';
    if (mode === 'trueBlack') return 'rgba(212, 175, 55, 0.18)';
    return 'rgba(212, 175, 55, 0.22)';
  };
  const tintColor = getTintColor();

  const styles = createStyles(dynamicTheme, config, tintColor);
  const initials = getInitials();

  const renderContent = () => {
    if (imageUri && !imageFailed) {
      return (
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: imageUri }}
            style={styles.image}
            onError={() => setImageFailed(true)}
          />
          <View style={styles.tintOverlay} />
        </View>
      );
    }

    if (isAuthenticated && initials) {
      return (
        <View style={styles.initialsContainer}>
          <Text style={styles.initials}>{initials}</Text>
        </View>
      );
    }

    return (
      <View style={styles.placeholderContainer}>
        <Ionicons
          name="person"
          size={config.icon}
          color={dynamicTheme.colors.goldMuted}
        />
      </View>
    );
  };

  return (
    <>
      <TouchableOpacity
        style={styles.wrapper}
        onPress={handlePress}
        disabled={!editable}
        activeOpacity={editable ? 0.7 : 1}
        accessibilityLabel={editable ? t('profileAvatar.changeProfilePhoto') : t('profileAvatar.profilePhoto')}
        accessibilityRole="button"
        accessibilityHint={editable ? t('profileAvatar.changePhotoHint') : undefined}
      >
        <View style={styles.container}>
          {renderContent()}
          <View style={styles.borderOverlay} />
        </View>
        
        {/* Badge outside the overflow:hidden container */}
        {editable && !imageUri && (
          <View style={styles.editBadge}>
            <Ionicons
              name="camera"
              size={config.badgeIcon}
              color={dynamicTheme.colors.background}
            />
          </View>
        )}
      </TouchableOpacity>

      {/* Full Screen Image Modal */}
      <Modal
        visible={showModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <SafeAreaView style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity
                onPress={() => setShowModal(false)}
                style={styles.modalCloseButton}
                accessibilityRole="button"
                accessibilityLabel={t('accessibility.closePhotoPreview')}
              >
                <Ionicons name="close" size={28} color="#FFF" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.modalImageContainer}>
              {imageUri && (
                <Image 
                  source={{ uri: imageUri }} 
                  style={styles.modalImage} 
                  resizeMode="contain"
                />
              )}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => {
                  setShowModal(false);
                  setTimeout(() => showPickerOptions(), 300);
                }}
                accessibilityRole="button"
                accessibilityLabel={t('accessibility.changePhoto')}
              >
                <Text style={styles.modalButtonText}>{t('profileAvatar.changePhoto')}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonDestructive]}
                onPress={removeImage}
                accessibilityRole="button"
                accessibilityLabel={t('accessibility.removePhoto')}
              >
                <Text style={styles.modalButtonTextDestructive}>{t('profileAvatar.removePhoto')}</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
}

const createStyles = (
  theme: ReturnType<typeof import('../../design/theme').createTheme>,
  config: { container: number; text: number; icon: number; badge: number; badgeIcon: number },
  tintColor: string
) =>
  StyleSheet.create({
    wrapper: {
      width: config.container,
      height: config.container,
      position: 'relative',
    },
    container: {
      width: '100%',
      height: '100%',
      borderRadius: config.container / 2,
      overflow: 'hidden',
      backgroundColor: theme.colors.surface,
    },
    borderOverlay: {
      ...StyleSheet.absoluteFillObject,
      borderRadius: config.container / 2,
      borderWidth: 1,
      borderColor: withOpacity(theme.colors.goldPrimary, theme.opacity.medium),
      zIndex: 10,
      pointerEvents: 'none',
    },
    imageContainer: {
      width: '100%',
      height: '100%',
      position: 'relative',
    },
    image: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
    },
    tintOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: tintColor,
    },
    initialsContainer: {
      width: '100%',
      height: '100%',
      backgroundColor: withOpacity(theme.colors.goldPrimary, theme.opacity.light),
      alignItems: 'center',
      justifyContent: 'center',
    },
    initials: {
      fontFamily: theme.typography.fontFamily.serif,
      fontSize: config.text,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.goldPrimary,
    },
    placeholderContainer: {
      width: '100%',
      height: '100%',
      backgroundColor: theme.colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    editBadge: {
      position: 'absolute',
      bottom: -2,
      right: -2,
      width: config.badge,
      height: config.badge,
      borderRadius: config.badge / 2,
      backgroundColor: theme.colors.goldPrimary,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: theme.colors.background,
      zIndex: 10,
    },
    
    // Modal Styles
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.9)',
    },
    modalContent: {
      flex: 1,
      justifyContent: 'space-between',
    },
    modalHeader: {
      padding: theme.spacing.relaxed,
      alignItems: 'flex-end',
    },
    modalCloseButton: {
      padding: 8,
    },
    modalImageContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalImage: {
      width: '100%',
      height: '80%',
    },
    modalActions: {
      padding: theme.spacing.relaxed,
      gap: theme.spacing.default,
    },
    modalButton: {
      backgroundColor: theme.colors.surface,
      padding: theme.spacing.default,
      borderRadius: theme.radius.medium,
      alignItems: 'center',
    },
    modalButtonDestructive: {
      backgroundColor: 'rgba(255, 59, 48, 0.1)',
    },
    modalButtonText: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.textPrimary,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    modalButtonTextDestructive: {
      fontFamily: theme.typography.fontFamily.sans,
      fontSize: theme.typography.fontSize.bodyM,
      color: theme.colors.error,
      fontWeight: theme.typography.fontWeight.semibold,
    },
  });

export const ProfileAvatar = React.memo(ProfileAvatarComponent, (prevProps, nextProps) => {
  return (
    prevProps.size === nextProps.size &&
    prevProps.editable === nextProps.editable &&
    prevProps.onImageChange === nextProps.onImageChange
  );
});

export default ProfileAvatar;
