import { View, Text, StyleSheet, TouchableOpacity, Linking, BackHandler, Modal, Platform } from 'react-native';
import { useEffect } from 'react';
import { RocketIcon } from '../../constants/Icons';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../constants/theme';

/**
 * Update screen that handles both mandatory and optional updates.
 *
 * Props:
 *   - visible: boolean — whether to show the screen
 *   - isMandatory: boolean — if true, user CANNOT dismiss this screen
 *   - currentVersion: string — user's installed version (e.g. "1.0.0")
 *   - targetVersion: string — version they should update to
 *   - updateUrl: string — Play Store / App Store URL
 *   - onDismiss: function — called when user taps "Later" (only used if !isMandatory)
 */
export default function UpdateScreen({
  visible,
  isMandatory,
  currentVersion,
  targetVersion,
  updateUrl,
  onDismiss,
}) {

  // Block Android hardware back button for mandatory updates
  // (can't let user back out of a forced update)
  useEffect(() => {
    if (!visible || !isMandatory) return;

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      return true; // Returning true tells the OS "I handled it, don't close anything"
    });

    return () => subscription.remove();
  }, [visible, isMandatory]);

  // Open Play Store / App Store
  const handleUpdate = async () => {
    try {
      const canOpen = await Linking.canOpenURL(updateUrl);
      if (canOpen) {
        await Linking.openURL(updateUrl);
      } else {
        // Fallback to HTTPS if market:// fails (e.g., no Play Store on device)
        const fallbackUrl = Platform.OS === 'android'
          ? `https://play.google.com/store/apps/details?id=com.zynkly.app`
          : `https://apps.apple.com/app/idPLACEHOLDER`;
        await Linking.openURL(fallbackUrl);
      }
    } catch (e) {
      console.error('[UpdateScreen] Could not open store:', e.message);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={false}
      onRequestClose={() => {
        // onRequestClose fires on Android back button — ignore for mandatory
        if (!isMandatory && onDismiss) onDismiss();
      }}
    >
      <View style={styles.container}>
        <View style={styles.content}>

          {/* Icon */}
          <View style={styles.iconCircle}>
            <RocketIcon size={48} color={Colors.primary} />
          </View>

          {/* Title */}
          <Text style={styles.title}>
            {isMandatory ? 'Update Required' : 'New Version Available'}
          </Text>

          {/* Subtitle */}
          <Text style={styles.subtitle}>
            {isMandatory
              ? 'Please update Zynkly to continue using the app. This update includes important improvements.'
              : 'A new version of Zynkly is available with fresh features and improvements.'
            }
          </Text>

          {/* Version info */}
          <View style={styles.versionBox}>
            <View style={styles.versionRow}>
              <Text style={styles.versionLabel}>Your version</Text>
              <Text style={styles.versionValue}>{currentVersion}</Text>
            </View>
            <View style={styles.versionDivider} />
            <View style={styles.versionRow}>
              <Text style={styles.versionLabel}>{isMandatory ? 'Required' : 'Latest'}</Text>
              <Text style={[styles.versionValue, styles.versionNew]}>{targetVersion}</Text>
            </View>
          </View>

          {/* Update button */}
          <TouchableOpacity style={styles.updateButton} onPress={handleUpdate}>
            <Text style={styles.updateButtonText}>Update Now</Text>
          </TouchableOpacity>

          {/* Later button — ONLY for optional updates */}
          {!isMandatory && (
            <TouchableOpacity style={styles.laterButton} onPress={onDismiss}>
              <Text style={styles.laterButtonText}>Maybe Later</Text>
            </TouchableOpacity>
          )}

        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  content: {
    width: '100%',
    alignItems: 'center',
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: Spacing.xl,
    paddingHorizontal: Spacing.md,
  },
  versionBox: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.xl,
    ...Shadow.sm,
  },
  versionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  versionLabel: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  versionValue: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  versionNew: {
    color: Colors.primary,
  },
  versionDivider: {
    height: 1,
    backgroundColor: Colors.border,
  },
  updateButton: {
    width: '100%',
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  updateButtonText: {
    color: Colors.white,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
  laterButton: {
    paddingVertical: Spacing.sm,
  },
  laterButtonText: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
  },
});