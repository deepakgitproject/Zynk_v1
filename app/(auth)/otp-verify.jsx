import { ArrowLeftIcon, LockIcon } from '../../constants/Icons';
import CustomPopup from '../../components/ui/CustomPopup';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useRef, useEffect } from 'react';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../constants/theme';
import { verifyOTP, sendOTP, createUserProfile } from '../../services/authService';
// import { registerForPushNotifications } from '../../services/notificationService';
import useAuthStore from '../../store/authStore';
import { supabase } from '../../services/supabase';

export default function OtpVerifyScreen() {
  const router = useRouter();
  const { phone } = useLocalSearchParams();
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

    const result = await sendOTP(phone);
    if (result.success) {
      showPopup('success', 'OTP Sent', 'A new OTP has been sent to your number.');
    } else {
      showPopup('error', 'Error', result.error || 'Failed to resend OTP. Try again.');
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
      showPopup('warning', 'Invalid OTP', 'Please enter the complete 6-digit OTP.');
      return;
    }

    setLoading(true);
    const result = await verifyOTP(phone, enteredOtp);
    setLoading(false);

    if (result.success) {
      const user = result.data.user;
      setUser(user);

      // Create user profile if new user
      await createUserProfile(user.id, phone);

      // Register for push notifications
      // await registerForPushNotifications(user.id);
        // Register for push notifications (lazy load to avoid Expo Go crash)



        //experiemnts
      try {
        const { registerForPushNotifications } = await import('../../services/notificationService');
        await registerForPushNotifications(user.id);
      } catch (e) {
        console.log('Push notifications not available:', e.message);
      }


      //till this line 



      // Check if user has filled profile (name exists)
      const { data: profile } = await supabase
        .from('users')
        .select('name')
        .eq('id', user.id)
        .single();

      if (profile?.name) {
        // Returning user — skip profile setup
        router.push('/(auth)/location-permission');
      } else {
        // New user — collect profile info
        router.push('/(auth)/profile-setup');
      }
    } else {
      showPopup('error', 'Invalid OTP', result.error || 'OTP is incorrect. Please try again.');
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

        <Text style={styles.title}>Verify your number</Text>
        <Text style={styles.subtitle}>
          We sent a 6-digit OTP to {phone}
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
        <Text style={styles.expiryText}>OTP expires in 1 minute</Text>

        {/* Resend with timer */}
        <TouchableOpacity
          style={styles.resendButton}
          onPress={handleResend}
          disabled={!canResend}
        >
          <Text style={styles.resendText}>
            {canResend
              ? "Didn't receive OTP? "
              : `Resend OTP in ${resendTimer}s`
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
            <Text style={styles.verifyButtonText}>Verify & Continue →</Text>
          )}
        </TouchableOpacity>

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
  icon: {
    fontSize: 36,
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
});