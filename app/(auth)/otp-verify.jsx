import { ArrowLeftIcon, LockIcon } from '../../constants/Icons';
import CustomPopup from '../../components/ui/CustomPopup';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useRef, useEffect } from 'react';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../constants/theme';
import { verifyOTP, sendOTP, createUserProfile } from '../../services/authService';
import useAuthStore from '../../store/authStore';
import { supabase } from '../../services/supabase';

export default function OtpVerifyScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const inputs = useRef([]);
  const [popup, setPopup] = useState({ visible: false, type: '', title: '', message: '' });
  const showPopup = (type, title, message) => setPopup({ visible: true, type, title, message });
  const closePopup = () => setPopup({ visible: false, type: '', title: '', message: '' });
  const setUser = useAuthStore(state => state.setUser);

  // Countdown timer
  useEffect(() => {
    if (resendTimer <= 0) {
      setCanResend(true);
      return;
    }
    const interval = setInterval(() => {
      setResendTimer(prev => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleResend = async () => {
    if (!canResend) return;
    setCanResend(false);
    setResendTimer(30);
    setOtp(['', '', '', '', '', '']);

    const result = await sendOTP(email);
    if (result.success) {
      showPopup('success', 'Code Sent', 'A new verification code has been sent to your email.');
    } else {
      showPopup('error', 'Error', result.error || 'Failed to resend code. Try again.');
    }
  };

  const handleChange = (text, index) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);
    if (text && index < 5) {
      inputs.current[index + 1].focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1].focus();
    }
  };

  const handleVerify = async () => {
    const enteredOtp = otp.join('');
    if (enteredOtp.length < 6) {
      showPopup('warning', 'Invalid Code', 'Please enter the complete 6-digit verification code.');
      return;
    }
    

    //demo
     // Demo account bypass — fixed OTP 123456 for Play Store testing
    if (email === 'demo@zynkly.com' && enteredOtp === '123456') {
      setLoading(true);
      try {
        // Sign in with demo account using Supabase admin-created user
        const { data, error } = await supabase.auth.signInWithPassword({
          email: 'demo@zynkly.com',
          password: 'ZynklyDemo2026!',
        });

        if (error) {
          setLoading(false);
          showPopup('error', 'Demo Login Failed', 'Please contact support.');
          return;
        }

        const user = data.user;
        setUser(user);
        router.replace('/(customer)/home');
      } catch (e) {
        setLoading(false);
        showPopup('error', 'Something went wrong', 'Please try again.');
      }
      return;
    }
    setLoading(true);

    try {
      // Step 1: Verify the OTP
      const result = await verifyOTP(email, enteredOtp);

      if (!result.success) {
        setLoading(false);
        showPopup('error', 'Invalid Code', result.error || 'Verification code is incorrect. Please try again.');
        return;
      }

      const user = result.data.user;
      setUser(user);

      // Step 2: Create user profile if new user
      await createUserProfile(user.id, email);

      // Step 3: Register for push notifications (lazy load to avoid Expo Go crash)
      try {
        const { registerForPushNotifications } = await import('../../services/notificationService');
        await registerForPushNotifications(user.id);
      } catch (e) {
        console.error('Push notification registration failed:', e.message);
        // Not critical — continue even if this fails
      }

      // Step 4: Check if user has filled profile (name exists)
      const { data: profile } = await supabase
        .from('users')
        .select('name')
        .eq('id', user.id)
        .single();

      // Step 5: Navigate — keep loading true so spinner shows until screen changes
      if (profile?.name) {
        // Returning user — skip profile setup
        router.replace('/(auth)/location-permission');
      } else {
        // New user — collect profile info
        router.replace('/(auth)/profile-setup');
      }
      // Note: Don't setLoading(false) here — the component unmounts on navigation
    } catch (e) {
      console.error('OTP verification flow error:', e.message);
      setLoading(false);
      showPopup('error', 'Something went wrong', 'Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <ArrowLeftIcon size={16} color={Colors.textSecondary} />
          <Text style={styles.backText}>Back</Text>
        </View>
      </TouchableOpacity>

      <View style={styles.content}>

        <View style={styles.iconContainer}>
          <LockIcon size={36} color={Colors.primary} />
        </View>

        <Text style={styles.title}>Verify your email</Text>
        <Text style={styles.subtitle}>
          We sent a 6-digit code to{'\n'}{email}
        </Text>

        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => (inputs.current[index] = ref)}
              style={[styles.otpInput, digit ? styles.otpInputFilled : null]}
              value={digit}
              onChangeText={(text) => handleChange(text, index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              keyboardType="number-pad"
              maxLength={1}
              textAlign="center"
            />
          ))}
        </View>

        {/* Expiry notice */}
        <Text style={styles.expiryText}>Code expires in 10 minutes</Text>

        {/* Resend with timer */}
        <TouchableOpacity
          style={styles.resendButton}
          onPress={handleResend}
          disabled={!canResend}
        >
          <Text style={styles.resendText}>
            {canResend
              ? "Didn't receive the code? "
              : `Resend code in ${resendTimer}s`
            }
            {canResend && <Text style={styles.resendLink}>Resend</Text>}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.verifyButton, loading && styles.verifyButtonDisabled]}
          onPress={handleVerify}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <Text style={styles.verifyButtonText}>Verify & Continue</Text>
          )}
        </TouchableOpacity>

        {/* Check spam note */}
        <Text style={styles.spamNote}>Check your spam/junk folder if you don't see the email</Text>

      </View>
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
    paddingHorizontal: Spacing.lg,
  },
  backButton: {
    marginTop: Spacing.md,
  },
  backText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xxl,
  },
  iconContainer: {
    width: 80,
    height: 80,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  otpContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  otpInput: {
    width: 48,
    height: 56,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  otpInputFilled: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  expiryText: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginBottom: Spacing.md,
  },
  resendButton: {
    marginBottom: Spacing.xl,
  },
  resendText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  resendLink: {
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
  verifyButton: {
    width: '100%',
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
  },
  verifyButtonDisabled: {
    backgroundColor: Colors.textMuted,
  },
  verifyButtonText: {
    color: Colors.white,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
  spamNote: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.md,
  },
});