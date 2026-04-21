import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Colors } from '../../constants/theme';

/**
 * OAuth callback landing page.
 *
 * When the user finishes Google sign-in, the OS opens zynkly://auth/callback.
 * This file exists so Expo Router has a valid destination to render (instead
 * of the "Unmatched Route" error screen).
 *
 * We deliberately do NOT navigate away from here — the auth flow in login.jsx
 * already listens for the Supabase session via onAuthStateChange and will
 * handle navigation to /(customer)/home or /(auth)/profile-setup once the
 * session is ready. Forcing a navigation here would race with that logic.
 *
 * The spinner just gives the user visual feedback for the brief moment
 * between "Google finished" and "Supabase session received."
 */
export default function AuthCallback() {
  useEffect(() => {
    // No-op: intentionally letting login.jsx handle routing.
    // This screen exists purely to satisfy Expo Router's URL matching.
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={Colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
});