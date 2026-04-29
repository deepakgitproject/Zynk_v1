import { MaleIcon, FemaleIcon, PeopleIcon, EyeSlashIcon, ShieldIcon, CircleUserIcon } from '../../constants/Icons';
import CustomPopup from '../../components/ui/CustomPopup';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useRef } from 'react';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../constants/theme';
import { supabase } from '../../services/supabase';
import useAuthStore from '../../store/authStore';

const GENDER_OPTIONS = [
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
  { label: 'Other', value: 'other' },
  { label: 'Prefer not to say', value: 'not_specified' },
];

const GENDER_ICONS = {
  male: (color) => <MaleIcon size={18} color={color} />,
  female: (color) => <FemaleIcon size={18} color={color} />,
  other: (color) => <PeopleIcon size={18} color={color} />,
  not_specified: (color) => <EyeSlashIcon size={18} color={color} />,
};

export default function ProfileSetupScreen() {
  const router = useRouter();
  const user = useAuthStore(state => state.user);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [popup, setPopup] = useState({ visible: false, type: '', title: '', message: '' });
  const showPopup = (type, title, message) => setPopup({ visible: true, type, title, message });
  const closePopup = () => setPopup({ visible: false, type: '', title: '', message: '' });
  // Ref for Age input so Name's return key can jump to Age
  const ageInputRef = useRef(null);
  // Ref for Phone input so Age's return key can jump to Phone
  const phoneInputRef = useRef(null);

  const handleContinue = async () => {
    if (!name.trim()) {
      showPopup('warning', 'Name Required', 'Please enter your name to continue.');
      return;
    }
    if (!gender) {
      showPopup('warning', 'Gender Required', 'Please select your gender to continue.');
      return;
    }
    if (age && (isNaN(Number(age)) || Number(age) < 18 || Number(age) > 120)) {
      showPopup('warning', 'Invalid Age', 'You must be between 18 and 120 years old.');
      return;
    }
    if (!phone.trim()) {
      showPopup('warning', 'Phone Required', 'Please enter your phone number to continue.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      showPopup('warning', 'Invalid Phone', 'Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setLoading(true);
    const updateData = {
      name: name.trim(),
      gender,
      phone: phone.trim(),
    };
    if (age) updateData.age = Number(age);

    const { error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', user.id);

    setLoading(false);

    if (error) {
      showPopup('error', 'Error', 'Something went wrong. Please try again.');
      return;
    }

    router.replace('/(auth)/location-permission');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        <View style={styles.header}>
          <CircleUserIcon size={48} color={Colors.primary} />
          <Text style={styles.title}>Tell us about yourself</Text>
          <Text style={styles.subtitle}>This helps us personalize your experience</Text>
        </View>

        {/* Name */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Full Name <Text style={styles.required}>*</Text></Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your full name"
            placeholderTextColor={Colors.textMuted}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            returnKeyType="next"
            onSubmitEditing={() => ageInputRef.current?.focus()}
            blurOnSubmit={false}
          />
        </View>

        {/* Gender */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Gender <Text style={styles.required}>*</Text></Text>
          <View style={styles.genderGrid}>
            {GENDER_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.genderOption,
                  gender === option.value && styles.genderOptionActive,
                ]}
                onPress={() => setGender(option.value)}
              >
                {GENDER_ICONS[option.value](gender === option.value ? Colors.primary : Colors.textSecondary)}
                <Text style={[
                  styles.genderText,
                  gender === option.value && styles.genderTextActive,
                ]}>{option.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.privacyNotice}>
            <ShieldIcon size={16} color={Colors.primary} />
            <Text style={styles.privacyText}>We take your privacy and security seriously. Your personal information is safe with us.</Text>
          </View>
        </View>

        {/* Age */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Age <Text style={styles.optional}>(optional)</Text></Text>
          <TextInput
            ref={ageInputRef}
            style={styles.input}
            placeholder="Enter your age"
            placeholderTextColor={Colors.textMuted}
            value={age}
            onChangeText={setAge}
            keyboardType="number-pad"
            maxLength={3}
            returnKeyType="next"
            onSubmitEditing={() => phoneInputRef.current?.focus()}
            blurOnSubmit={false}
          />
        </View>

        {/* Phone */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Phone Number <Text style={styles.required}>*</Text></Text>
          <View style={styles.phoneInputWrapper}>
            <Text style={styles.phonePrefix}>+91</Text>
            <TextInput
              ref={phoneInputRef}
              style={styles.phoneInput}
              placeholder="Enter your 10-digit mobile number"
              placeholderTextColor={Colors.textMuted}
              value={phone}
              onChangeText={setPhone}
              keyboardType="number-pad"
              maxLength={10}
              returnKeyType="done"
              onSubmitEditing={handleContinue}
            />
          </View>
        </View>

        {/* Continue Button */}
        <TouchableOpacity
          style={[styles.continueButton, loading && styles.continueButtonDisabled]}
          onPress={handleContinue}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <Text style={styles.continueButtonText}>Continue →</Text>
          )}
        </TouchableOpacity>

      </ScrollView>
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
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  header: {
    alignItems: 'center',
    marginTop: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  headerIcon: {
    fontSize: 48,
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  required: {
    color: Colors.error,
  },
  optional: {
    color: Colors.textMuted,
    fontWeight: FontWeight.regular,
    fontSize: FontSize.sm,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  phoneInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
  },
  phonePrefix: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontWeight: FontWeight.semibold,
    marginRight: Spacing.sm,
    paddingRight: Spacing.sm,
    borderRightWidth: 1,
    borderRightColor: Colors.border,
    paddingVertical: Spacing.md,
  },
  phoneInput: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    paddingVertical: Spacing.md,
  },
  helperText: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
    marginLeft: Spacing.xs,
  },
  genderGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  genderOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  genderOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  genderIcon: {
    fontSize: 18,
  },
  genderText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  genderTextActive: {
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
  privacyNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.md,
    padding: Spacing.sm,
  },
  privacyIcon: {
    fontSize: 16,
  },
  privacyText: {
    fontSize: FontSize.xs,
    color: Colors.primary,
    flex: 1,
    lineHeight: 18,
  },
  continueButton: {
    width: '100%',
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  continueButtonDisabled: {
    backgroundColor: Colors.textMuted,
  },
  continueButtonText: {
    color: Colors.white,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
});