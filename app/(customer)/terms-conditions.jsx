import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../constants/theme';
import { ArrowLeftIcon, FileIcon } from '../../constants/Icons';

const SECTIONS = [
  {
    title: '1. Services and Platform Role',
    content: 'The Platform enables Customers to discover, book, and pay for home-based services such as cleaning and housekeeping provided by independent third-party service providers ("Professionals"). The Company is a technology intermediary and does not itself provide services. Professionals are independent and not employees, agents, or partners of the Company. The Company does not guarantee availability of Professionals within any specific time.',
  },
  {
    title: '2. Eligibility',
    content: 'You must be at least 18 years old and agree to comply with all applicable laws in India.',
  },
  {
    title: '3. Account Creation',
    content: 'You must create an account to use the Services. You agree to provide accurate information and are responsible for maintaining account confidentiality. All activities under your account are your responsibility.',
  },
  {
    title: '4. Bookings',
    content: 'Bookings are subject to availability. Confirmation will be provided via SMS, email, or app notification. If a Professional is unavailable, the Company may reschedule or cancel. You must provide proper access, utilities, and safe conditions for service.',
  },
  {
    title: '5. Payments',
    content: 'Fees will be shown at the time of booking and may include service charges, convenience fees, materials, and taxes. Payments must be made through the Platform only. Off-platform payments are strictly prohibited. Fees are generally non-refundable unless required by law. Prices may vary dynamically based on demand, time, and location.',
  },
  {
    title: '6. Prepaid Balance',
    content: 'The Platform may allow prepaid balance usage. Prepaid balance is non-transferable, non-refundable (except where required by law), and may expire after 1 year. Maximum prepaid balance may be capped at INR 10,000.',
  },
  {
    title: '7. Customer Conduct',
    content: 'You must treat Professionals respectfully. Abuse, harassment, or discrimination is prohibited. You must provide a safe and clean environment and secure valuables before service. The Company may suspend accounts for misconduct.',
  },
  {
    title: '8. Company Liability',
    content: 'The Company does not control or supervise Professionals and is not responsible for service quality, safety, or outcomes. Any contract for services is between you and the Professional.',
  },
  {
    title: '9. Intellectual Property',
    content: 'All Platform content and technology belong to the Company.',
  },
  {
    title: '10. Data and Privacy',
    content: 'Your data will be processed as per the Privacy Policy. Data may be shared with service providers for service delivery.',
  },
  {
    title: '11. Limitation of Liability',
    content: 'The Company is not liable for indirect or consequential damages. Total liability is limited to the lower of the amount paid for the service or INR 6,000.',
  },
  {
    title: '12. Termination',
    content: 'The Company may suspend or terminate accounts for violations. You may terminate your account anytime. Certain provisions survive termination.',
  },
  {
    title: '13. Governing Law',
    content: 'These Terms are governed by Indian law. Courts in Uttar Pradesh shall have jurisdiction. Disputes may be resolved via arbitration under Indian law.',
  },
  {
    title: '14. Grievance Redressal',
    content: 'For support, email support@zynkly.com. The Company will respond within reasonable timelines as per applicable law.',
  },
];

export default function TermsConditionsScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeftIcon size={18} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Terms of Service</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <FileIcon size={36} color={Colors.primary} />
          </View>
          <Text style={styles.heroTitle}>Terms & Conditions</Text>
          <Text style={styles.heroSub}>Last updated: March 30, 2026</Text>
        </View>

        {/* Intro */}
        <View style={styles.card}>
          <Text style={styles.introText}>
            These Terms and Conditions govern the use of services made available on or through the Zynkly Private Limited website and Android mobile application. By accessing or using the Platform, you agree to these Terms.
          </Text>
        </View>

        {/* All Sections in One Card */}
        <View style={styles.card}>
          {SECTIONS.map((section, index) => (
            <View key={index} style={{ marginBottom: index < SECTIONS.length - 1 ? Spacing.lg : 0 }}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Text style={styles.sectionContent}>{section.content}</Text>
            </View>
          ))}
          <View style={{ marginTop: Spacing.lg }}>
            <Text style={styles.sectionTitle}>Zynkly Private Limited</Text>
            <Text style={styles.sectionContent}>Registered Office: 724/1, Ward No. 31, Nayagaon, Lahar Gird, Jhansi - 284003, Uttar Pradesh, India</Text>
            <Text style={[styles.sectionContent, { marginTop: Spacing.sm }]}>Contact: support@zynkly.com</Text>
          </View>
        </View>

        <Text style={styles.copyright}>© 2026 Zynkly Private Limited. All Rights Reserved.</Text>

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
  hero: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  heroIcon: {
    width: 72, height: 72,
    backgroundColor: Colors.primaryLight,
    borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  heroSub: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadow.sm,
  },
  introText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  sectionContent: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 21,
  },
  copyright: {
    textAlign: 'center',
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginTop: Spacing.lg,
  },
});