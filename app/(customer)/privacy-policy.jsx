import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../constants/theme';
import { ArrowLeftIcon, ShieldIcon } from '../../constants/Icons';

const SECTIONS = [
  {
    title: '1. Information We Collect',
    content: 'We may collect contact data (name, phone, email, address), identity data (username, profile details, gender), communication data (feedback, chats), technical data (IP address, device details), transaction data (payment details, booking history), and usage data (platform activity, preferences).',
  },
  {
    title: '2. How We Collect Data',
    content: 'We collect data directly from you when you register, book services, fill forms, or contact support. We also collect data automatically through cookies, analytics tools, and device tracking. We may receive data from third parties such as analytics providers, payment partners, and service professionals.',
  },
  {
    title: '3. How We Use Your Data',
    content: 'We use your data to create and manage your account, provide and improve services, enable service professionals to serve you, process payments, send updates and notifications, improve user experience, ensure platform security, and comply with legal obligations.',
  },
  {
    title: '4. Cookies Policy',
    content: 'We use cookies to understand user behavior, improve performance, store preferences, and provide a personalized experience. You can disable cookies via your browser settings.',
  },
  {
    title: '5. Sharing of Data',
    content: 'We may share your data with service professionals, internal teams and affiliates, payment gateways and vendors, analytics and marketing partners, and government authorities if required by law. All third parties are required to handle your data securely.',
  },
  {
    title: '6. Your Rights',
    content: 'You have the right to access your personal data, update or correct your data, and opt out of marketing communications. To request access or correction, contact us at support@zynkly.com.',
  },
  {
    title: '7. Account Deletion',
    content: 'You can request account deletion by emailing support@zynkly.com. Processing time is up to 7 working days. Some data may be retained for legal purposes.',
  },
  {
    title: '8. Data Security',
    content: 'We use industry-standard measures such as encryption, secure servers, and password protection. You are responsible for keeping your login credentials secure.',
  },
  {
    title: '9. Data Retention',
    content: 'We retain your data as long as your account is active, as required by law, and for legitimate business purposes.',
  },
  {
    title: '10. Payments',
    content: 'We use trusted payment gateways (e.g., Razorpay). Your payment data is encrypted, we do not store full card details, and transactions comply with PCI-DSS standards.',
  },
];

export default function PrivacyPolicyScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeftIcon size={18} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Privacy Policy</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <ShieldIcon size={36} color={Colors.primary} />
          </View>
          <Text style={styles.heroTitle}>Your Privacy Matters</Text>
          <Text style={styles.heroSub}>Last updated: November 9, 2024</Text>
        </View>

        {/* Intro */}
        <View style={styles.card}>
          <Text style={styles.introText}>
            At Zynkly Private Limited, we value your privacy and are committed to protecting your personal data. This Privacy Policy explains how we collect, use, store, process, and disclose your information when you use our Platform.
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
            <Text style={styles.sectionTitle}>Contact Us</Text>
            <Text style={styles.sectionContent}>For any privacy-related queries or complaints, reach out to us at support@zynkly.com</Text>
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