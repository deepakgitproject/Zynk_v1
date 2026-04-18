import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { useState } from 'react';
import * as Location from 'expo-location';
import { LocationDotIcon, CheckIcon } from '../../constants/Icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../constants/theme';
import CustomPopup from '../../components/ui/CustomPopup';

export default function LocationPermissionScreen() {
  const router = useRouter();
  const [showSettingsPopup, setShowSettingsPopup] = useState(false);

  const handleAllow = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        router.replace('/(customer)/home');
      } else {
        setShowSettingsPopup(true);
      }
    } catch (e) {
      router.replace('/(customer)/home');
    }
  };

  const handleOpenSettings = () => {
    setShowSettingsPopup(false);
    Linking.openSettings();
  };

  const handleClosePopup = () => {
    setShowSettingsPopup(false);
  };

  const handleSkip = () => {
    router.replace('/(customer)/home');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>

        {/* Icon */}
        <View style={styles.iconContainer}>
          <LocationDotIcon size={48} color={Colors.primary} />
        </View>

        {/* Title */}
        <Text style={styles.title}>Where are you?</Text>
        <Text style={styles.subtitle}>
          Zynkly needs your location to check if cleaning services are available in your area
        </Text>

        {/* Features */}
        <View style={styles.featureList}>
          <View style={styles.featureItem}>
            <CheckIcon size={16} color={Colors.primary} />
            <Text style={styles.featureText}>Find cleaners near you</Text>
          </View>
          <View style={styles.featureItem}>
            <CheckIcon size={16} color={Colors.primary} />
            <Text style={styles.featureText}>Check service availability in your area</Text>
          </View>
          <View style={styles.featureItem}>
            <CheckIcon size={16} color={Colors.primary} />
            <Text style={styles.featureText}>Get accurate arrival times</Text>
          </View>
        </View>

        {/* Buttons */}
        <TouchableOpacity
          style={styles.allowButton}
          onPress={handleAllow}
        >
          <Text style={styles.allowButtonText}>Allow Location Access</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.skipButton}
          onPress={handleSkip}
        >
          <Text style={styles.skipButtonText}>Skip for now</Text>
        </TouchableOpacity>

        <Text style={styles.note}>
          You can change this anytime in your phone settings
        </Text>

      </View>

      <CustomPopup
        visible={showSettingsPopup}
        type="warning"
        title="Location Access Denied"
        message="To find cleaners near you, please enable location permission in your phone settings."
        buttonText="SETTINGS"
        cancelButtonText="CLOSE"
        onConfirm={handleOpenSettings}
        onClose={handleClosePopup}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.lg,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xxl,
  },
  iconContainer: {
    width: 100,
    height: 100,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  icon: {
    fontSize: 48,
  },
  title: {
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    lineHeight: 22,
  },
  featureList: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  featureIcon: {
    fontSize: 18,
  },
  featureText: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
  },
  allowButton: {
    width: '100%',
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  allowButtonText: {
    color: Colors.white,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
  skipButton: {
    width: '100%',
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
    marginBottom: Spacing.lg,
  },
  skipButtonText: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
  },
  note: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    textAlign: 'center',
  },
});