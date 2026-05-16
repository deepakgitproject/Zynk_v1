import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../constants/theme';
import { ArrowLeftIcon, HeadsetIcon, ChevronRightIcon } from '../../constants/Icons';
import { fetchSupportContacts, fetchSupportFaqs } from '../../services/supportService';

export default function HelpSupportScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [faqs, setFaqs] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);

    // Fetch both contacts and FAQs in parallel
    const [contactsResult, faqsResult] = await Promise.all([
      fetchSupportContacts(),
      fetchSupportFaqs(),
    ]);

    if (contactsResult.success && faqsResult.success) {
      setContacts(contactsResult.data);
      setFaqs(faqsResult.data);
    } else {
      setError('Could not load support information. Please check your internet connection.');
    }

    setLoading(false);
  };

  // Handle contact tap — open email or phone app
  const handleContactPress = (contact) => {
    if (contact.contact_type === 'email') {
      Linking.openURL(`mailto:${contact.contact_value}`);
    } else if (contact.contact_type === 'phone') {
      Linking.openURL(`tel:${contact.contact_value}`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.replace('/(customer)/profile')}>
          <ArrowLeftIcon size={18} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help & Support</Text>
        <View style={{ width: 38 }} />
      </View>

      {/* Loading State */}
      {loading && (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      )}

      {/* Error State */}
      {!loading && error && (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadData}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Content */}
      {!loading && !error && (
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
          {contacts.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Contact Us</Text>
              <View style={styles.card}>
                {contacts.map((contact, index) => (
                  <View key={contact.id}>
                    <TouchableOpacity style={styles.contactRow} onPress={() => handleContactPress(contact)}>
                      <View style={[styles.contactIconBox, { backgroundColor: contact.icon_bg_color || Colors.primaryLight }]}>
                        <HeadsetIcon size={20} color={Colors.primary} />
                      </View>
                      <View style={styles.contactInfo}>
                        <Text style={styles.contactTitle}>{contact.title}</Text>
                        <Text style={styles.contactSubtitle}>{contact.subtitle}</Text>
                        {contact.description && (
                          <Text style={styles.contactDesc}>{contact.description}</Text>
                        )}
                      </View>
                      <ChevronRightIcon size={14} color={Colors.textMuted} />
                    </TouchableOpacity>
                    {index < contacts.length - 1 && <View style={styles.divider} />}
                  </View>
                ))}
              </View>
            </>
          )}

          {/* FAQ */}
          {faqs.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
              <View style={styles.card}>
                {faqs.map((item, index) => (
                  <View key={item.id}>
                    <View style={styles.faqItem}>
                      <Text style={styles.faqQuestion}>{item.question}</Text>
                      <Text style={styles.faqAnswer}>{item.answer}</Text>
                    </View>
                    {index < faqs.length - 1 && <View style={styles.divider} />}
                  </View>
                ))}
              </View>
            </>
          )}

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Zynkly Private Limited</Text>
            <Text style={styles.footerSub}>support@zynkly.com</Text>
          </View>

          <View style={{ height: Spacing.xxl }} />
        </ScrollView>
      )}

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

  // Loading & Error states
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  loadingText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  errorText: {
    fontSize: FontSize.md,
    color: Colors.error,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.full,
  },
  retryText: {
    color: Colors.white,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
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