import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../constants/theme';
import { ArrowLeftIcon, HeadsetIcon, ChevronRightIcon } from '../../constants/Icons';

const CONTACT_OPTIONS = [
  {
    id: 'email',
    title: 'Email Us',
    subtitle: 'support@zynkly.com',
    description: 'We typically respond within 24 hours',
    iconBg: Colors.primaryLight,
    action: () => Linking.openURL('mailto:support@zynkly.com'),
  },
  {
    id: 'phone1',
    title: 'Call Us',
    subtitle: '+91 77229 62773',
    description: 'Available Mon–Sat, 9 AM – 7 PM',
    iconBg: '#E3F2FD',
    action: () => Linking.openURL('tel:+917722962773'),
  },
  {
    id: 'phone2',
    title: 'Alternate Number',
    subtitle: '+91 85330 69221',
    description: 'Available Mon–Sat, 9 AM – 7 PM',
    iconBg: '#FFF3E0',
    action: () => Linking.openURL('tel:+918533069221'),
  },
];

const FAQ_ITEMS = [
  {
    q: 'How do I book a cleaning service?',
    a: 'Browse services on the home screen, add to cart, select your address and schedule, then pay to confirm.',
  },
  {
    q: 'Can I cancel a booking?',
    a: 'Please contact our support team to cancel or reschedule a booking.',
  },
  {
    q: 'How do I change my address?',
    a: 'Go to Profile → Address Book to add, edit, or delete saved addresses.',
  },
  {
    q: 'Is my payment secure?',
    a: 'Yes, all payments are processed securely through Razorpay with industry-standard encryption.',
  },
];

export default function HelpSupportScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeftIcon size={18} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help & Support</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <HeadsetIcon size={40} color={Colors.primary} />
          </View>
          <Text style={styles.heroTitle}>How can we help?</Text>
          <Text style={styles.heroSub}>We're here to make your experience better</Text>
        </View>

        {/* Contact Options */}
        <Text style={styles.sectionTitle}>Contact Us</Text>
        <View style={styles.card}>
          {CONTACT_OPTIONS.map((option, index) => (
            <View key={option.id}>
              <TouchableOpacity style={styles.contactRow} onPress={option.action}>
                <View style={[styles.contactIconBox, { backgroundColor: option.iconBg }]}>
                  <HeadsetIcon size={20} color={Colors.primary} />
                </View>
                <View style={styles.contactInfo}>
                  <Text style={styles.contactTitle}>{option.title}</Text>
                  <Text style={styles.contactSubtitle}>{option.subtitle}</Text>
                  <Text style={styles.contactDesc}>{option.description}</Text>
                </View>
                <ChevronRightIcon size={14} color={Colors.textMuted} />
              </TouchableOpacity>
              {index < CONTACT_OPTIONS.length - 1 && <View style={styles.divider} />}
            </View>
          ))}
        </View>

        {/* FAQ */}
        <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
        <View style={styles.card}>
          {FAQ_ITEMS.map((item, index) => (
            <View key={index}>
              <View style={styles.faqItem}>
                <Text style={styles.faqQuestion}>{item.q}</Text>
                <Text style={styles.faqAnswer}>{item.a}</Text>
              </View>
              {index < FAQ_ITEMS.length - 1 && <View style={styles.divider} />}
            </View>
          ))}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Zynkly Private Limited</Text>
          <Text style={styles.footerSub}>support@zynkly.com</Text>
        </View>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    ...Shadow.sm,
  },
  backButton: {
    width: 38, height: 38,
    backgroundColor: Colors.background,
    borderRadius: Radius.full,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
  },

  // Hero
  hero: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  heroIcon: {
    width: 80, height: 80,
    backgroundColor: Colors.primaryLight,
    borderRadius: 24,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  heroSub: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },

  // Section
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
  },

  // Card
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    ...Shadow.sm,
  },

  // Contact
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.md,
  },
  contactIconBox: {
    width: 44, height: 44,
    borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  contactInfo: { flex: 1 },
  contactTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  contactSubtitle: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
    marginTop: 1,
  },
  contactDesc: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginLeft: 70,
  },

  // FAQ
  faqItem: {
    padding: Spacing.md,
  },
  faqQuestion: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  faqAnswer: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },

  // Footer
  footer: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  footerText: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    fontWeight: FontWeight.medium,
  },
  footerSub: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
});