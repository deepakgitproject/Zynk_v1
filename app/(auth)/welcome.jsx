import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../constants/theme';
import LegalViewerModal from '../../components/ui/LegalViewerModal';

export default function WelcomeScreen() {
  const router = useRouter();
  const [legalModal, setLegalModal] = useState({ visible: false, docType: null });
  const openLegal = (docType) => setLegalModal({ visible: true, docType });
  const closeLegal = () => setLegalModal({ visible: false, docType: null });

  return (
    <SafeAreaView style={styles.container}>
      
      {/* Logo */}
      <View style={styles.logoContainer}>
        <Image
          source={require('../../assets/icon.png')}
          style={styles.logoIcon}
        />
      </View>

      {/* Brand Name */}
      <Text style={styles.brandName}>ZYNKLY</Text>
      <Text style={styles.tagline}>Your room, spotless in minutes.</Text>

      {/* Hero Image */}
      <View style={styles.heroImageContainer}>
        <Image
          source={require('../../assets/hero.jpg')}
          style={styles.heroImage}
          resizeMode="cover"
        />
      </View>

      {/* Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.replace('/(auth)/login')}
        >
          <Text style={styles.primaryButtonText}>Get Started</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => router.replace('/(auth)/login')}
        >
          <Text style={styles.secondaryButtonText}>Login with Gmail</Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>PROFESSIONAL • RELIABLE • AFFORDABLE</Text>
        <Text style={styles.terms}>
          By continuing, you agree to our{' '}
          <Text style={styles.termsLink} onPress={() => openLegal('terms_conditions')}>
            TERMS
          </Text>
          {'  '}&{'  '}
          <Text style={styles.termsLink} onPress={() => openLegal('privacy_policy')}>
            Privacy Policy
          </Text>
        </Text>
      </View>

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
    paddingHorizontal: Spacing.lg,
  },
  logoContainer: {
    width: 80,
    height: 80,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.xl,
  },
  logoIcon: {
  width: 65,
  height: 65,
  borderRadius: 15,
  resizeMode: 'cover', // or 'cover'
},
  brandName: {
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.extrabold,
    color: Colors.primary,
    marginTop: Spacing.md,
    letterSpacing: 2,
  },
  tagline: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  heroImageContainer: {
    width: '100%',
    height: 280,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    marginTop: Spacing.xl,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  buttonContainer: {
    width: '100%',
    marginTop: Spacing.xl,
    gap: Spacing.md,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: Colors.white,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  secondaryButtonText: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
  },
  footer: {
    marginTop: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  footerText: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    letterSpacing: 1.5,
  },
  footerLinks: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  footerLink: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  terms: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  termsLink: {
    textDecorationLine: 'underline',
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
});