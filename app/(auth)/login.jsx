import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../constants/theme';
import { sendOTP } from '../../services/authService';
import { ShieldIcon } from '../../constants/Icons';
import CustomPopup from '../../components/ui/CustomPopup';

export default function LoginScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [popup, setPopup] = useState({ visible: false, type: '', title: '', message: '' });
  const showPopup = (type, title, message) => setPopup({ visible: true, type, title, message });
  const closePopup = () => setPopup({ visible: false, type: '', title: '', message: '' });

  const handleSendOTP = async () => {
    if (phone.length < 10) {
      showPopup('warning', 'Invalid Number', 'Please enter a valid 10-digit phone number.');
      return;
    }
    setLoading(true);
    const fullPhone = '+91' + phone;
    const result = await sendOTP(fullPhone);
    setLoading(false);

    if (result.success) {
      router.push({
        pathname: '/(auth)/otp-verify',
        params: { phone: fullPhone },
      });
    } else {
      showPopup('error', 'OTP Failed', result.error || 'Failed to send OTP. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>

        <ShieldIcon size={28} color={Colors.primary} />
        <Text style={styles.brandName}>ZYNKLY</Text>
        <Text style={styles.tagline}>Reliable cleaning at your fingertips</Text>

        

        <Text style={styles.label}>Phone Number</Text>
        <View style={styles.phoneInputContainer}>
          <View style={styles.countryCode}>
            <Text style={styles.flag}>IN</Text>
            <Text style={styles.code}>+91</Text>
          </View>
          <TextInput
            style={styles.phoneInput}
            placeholder="000-000-0000"
            placeholderTextColor={Colors.textMuted}
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
            maxLength={10}
          />
        </View>

        <TouchableOpacity
          style={[styles.otpButton, loading && styles.otpButtonDisabled]}
          onPress={handleSendOTP}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <Text style={styles.otpButtonText}>Send OTP →</Text>
          )}
        </TouchableOpacity>

        <View style={styles.dividerContainer}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or continue with</Text>
          <View style={styles.dividerLine} />
        </View>

        <TouchableOpacity
          style={styles.googleButton}
          onPress={() => showPopup('coming', 'Coming Soon', 'Google sign-in will be available soon!')}
        >
          <Text style={styles.googleIcon}>G</Text>
          <Text style={styles.googleText}>Google</Text>
        </TouchableOpacity>

        

      </View>

      <Text style={styles.terms}>
        BY CONTINUING, YOU AGREE TO OUR{' '}
        <Text style={styles.termsLink}>TERMS</Text>
        {' '}&{' '}
        <Text style={styles.termsLink}>PRIVACY POLICY</Text>
      </Text>
      <CustomPopup
        visible={popup.visible}
        type={popup.type}
        title={popup.title}
        message={popup.message}
        onClose={closePopup}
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
  logoIcon: {
    fontSize: 28,
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  brandName: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.extrabold,
    color: Colors.secondary,
    letterSpacing: 2,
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
  phoneInputContainer: {
    flexDirection: 'row',
    width: '100%',
    borderRadius: Radius.full,
    backgroundColor: Colors.background,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  countryCode: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    gap: Spacing.xs,
    borderRightWidth: 1,
    borderRightColor: Colors.border,
  },
  flag: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  code: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
  },
  phoneInput: {
    flex: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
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
    marginBottom: Spacing.lg,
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
  signupText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  signupLink: {
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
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
  },
});