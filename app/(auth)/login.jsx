import { makeRedirectUri } from 'expo-auth-session';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../constants/theme';
import { sendOTP, getGoogleOAuthUrl } from '../../services/authService';
import { supabase } from '../../services/supabase';
import { ShieldIcon } from '../../constants/Icons';
import CustomPopup from '../../components/ui/CustomPopup';
import LegalViewerModal from '../../components/ui/LegalViewerModal';
import * as WebBrowser from 'expo-web-browser';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [popup, setPopup] = useState({ visible: false, type: '', title: '', message: '' });
  const showPopup = (type, title, message) => setPopup({ visible: true, type, title, message });
  const closePopup = () => setPopup({ visible: false, type: '', title: '', message: '' });
  const [legalModal, setLegalModal] = useState({ visible: false, docType: null });
  const openLegal = (docType) => setLegalModal({ visible: true, docType });
  const closeLegal = () => setLegalModal({ visible: false, docType: null });

  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleSendOTP = async () => {
    if (!email.trim()) {
      showPopup('warning', 'Email Required', 'Please enter your email address.');
      return;
    }
    if (!validateEmail(email.trim())) {
      showPopup('warning', 'Invalid Email', 'Please enter a valid email address.');
      return;
    }

    setLoading(true);
    const result = await sendOTP(email.trim().toLowerCase());
    setLoading(false);

    if (result.success) {
      router.push({
        pathname: '/(auth)/otp-verify',
        params: { email: email.trim().toLowerCase() },
      });
    } else {
      showPopup('error', 'OTP Failed', result.error || 'Failed to send OTP. Please try again.');
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      const redirectUrl = makeRedirectUri({ scheme: 'zynkly', path: 'auth/callback' });
      const result = await getGoogleOAuthUrl(redirectUrl);
      if (!result.success) {
        showPopup('error', 'Error', result.error || 'Failed to start Google sign-in.');
        setLoading(false);
        return;
      }

      const authResult = await WebBrowser.openAuthSessionAsync(
        result.url,
        redirectUrl
      );

      if (authResult.type === 'success' && authResult.url) {
        const url = authResult.url;

        // Extract params from URL — Supabase OAuth returns tokens in hash (#) fragment,
        // but fallback to query string (?) just in case
        let paramString = '';
        if (url.includes('#')) {
          paramString = url.split('#')[1] || '';
        } else if (url.includes('?')) {
          paramString = url.split('?')[1] || '';
        }

        const params = new URLSearchParams(paramString);
        const accessToken = params.get('access_token');
        const refreshToken = params.get('refresh_token');

        if (accessToken) {
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (error) {
            showPopup('error', 'Error', 'Failed to complete sign-in. Please try again.');
          } else {
            const user = data.user;

            await supabase
              .from('users')
              .upsert([{ id: user.id, email: user.email }], { onConflict: 'id' });

            const { data: profile } = await supabase
              .from('users')
              .select('name')
              .eq('id', user.id)
              .single();

            if (profile?.name) {
              router.replace('/(customer)/home');
            } else {
              router.replace('/(auth)/profile-setup');
            }
          }
        }
      }
    } catch (error) {
      showPopup('error', 'Error', 'Google sign-in failed. Please try again.');
    }
    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>

        <ShieldIcon size={28} color={Colors.primary} />
        <Text style={styles.brandName}>ZYNKLY</Text>
        <Text style={styles.tagline}>Reliable cleaning at your fingertips</Text>

        <Text style={styles.label}>Email Address</Text>
        <TextInput
          style={styles.emailInput}
          placeholder="your@email.com"
          placeholderTextColor={Colors.textMuted}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          value={email}
          onChangeText={setEmail}
        />

        <TouchableOpacity
          style={[styles.otpButton, loading && styles.otpButtonDisabled]}
          onPress={handleSendOTP}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <Text style={styles.otpButtonText}>Send Verification Code</Text>
          )}
        </TouchableOpacity>

        <View style={styles.dividerContainer}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or continue with</Text>
          <View style={styles.dividerLine} />
        </View>

        <TouchableOpacity
          style={[styles.googleButton, loading && { opacity: 0.6 }]}
          onPress={() => {
            if (__DEV__) {
              showPopup('info', 'Dev Mode', 'Google sign-in works in the installed app only. Use email OTP for testing.');
            } else {
              handleGoogleSignIn();
            }
          }}
          disabled={loading}
        >
          <Text style={styles.googleIcon}>G</Text>
          <Text style={styles.googleText}>Google</Text>
        </TouchableOpacity>

      </View>

      <Text style={styles.terms}>
        BY CONTINUING, YOU AGREE TO OUR{' '}
        <Text style={styles.termsLink} onPress={() => openLegal('terms_conditions')}>
          TERMS
        </Text>
        {' '}&{' '}
        <Text style={styles.termsLink} onPress={() => openLegal('privacy_policy')}>
          PRIVACY POLICY
        </Text>
      </Text>

      <CustomPopup
        visible={popup.visible}
        type={popup.type}
        title={popup.title}
        message={popup.message}
        onClose={closePopup}
      />

      <LegalViewerModal
        visible={legalModal.visible}
        docType={legalModal.docType}
        onClose={closeLegal}
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  card: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  brandName: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.extrabold,
    color: Colors.secondary,
    letterSpacing: 2,
    marginTop: Spacing.sm,
  },
  tagline: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  label: {
    alignSelf: 'flex-start',
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  emailInput: {
    width: '100%',
    backgroundColor: Colors.background,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  otpButton: {
    width: '100%',
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  otpButtonDisabled: {
    backgroundColor: Colors.textMuted,
  },
  otpButtonText: {
    color: Colors.white,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
  googleButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  googleIcon: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: '#4285F4',
  },
  googleText: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
  },
  terms: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.lg,
    letterSpacing: 0.5,
  },
  termsLink: {
    textDecorationLine: 'underline',
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
});