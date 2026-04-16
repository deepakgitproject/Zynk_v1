import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../constants/theme';
import { ShieldIcon, FileIcon } from '../../constants/Icons';
import { fetchLegalContent } from '../../services/legalService';

/**
 * Reusable modal to display Privacy Policy or Terms & Conditions.
 * Safe to use on auth screens — doesn't navigate anywhere.
 * 
 * Props:
 * - visible: boolean — whether modal is shown
 * - docType: 'privacy_policy' | 'terms_conditions'
 * - onClose: function — called when user taps close
 */
export default function LegalViewerModal({ visible, docType, onClose }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [content, setContent] = useState(null);

  useEffect(() => {
    if (visible && docType) {
      loadContent();
    }
  }, [visible, docType]);

  const loadContent = async () => {
    setLoading(true);
    setError(null);
    const result = await fetchLegalContent(docType);
    if (result.success) {
      setContent(result.data);
    } else {
      setError('Could not load content. Please check your internet connection.');
    }
    setLoading(false);
  };

  // Format date (e.g. "2024-11-09" → "November 9, 2024")
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
    } catch (e) {
      return dateStr;
    }
  };

  // Choose icon and header title based on docType
  const IconComponent = docType === 'privacy_policy' ? ShieldIcon : FileIcon;
  const headerTitle = docType === 'privacy_policy' ? 'Privacy Policy' : 'Terms of Service';

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>

          {/* Handle */}
          <View style={styles.handle} />

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{headerTitle}</Text>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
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
              <TouchableOpacity style={styles.retryButton} onPress={loadContent}>
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Content */}
          {!loading && !error && content && (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

              {/* Hero */}
              <View style={styles.hero}>
                <View style={styles.heroIcon}>
                  <IconComponent size={32} color={Colors.primary} />
                </View>
                <Text style={styles.heroTitle}>{content.title}</Text>
                <Text style={styles.heroSub}>Last updated: {formatDate(content.last_updated)}</Text>
              </View>

              {/* Intro */}
              {content.intro && (
                <View style={styles.card}>
                  <Text style={styles.introText}>{content.intro}</Text>
                </View>
              )}

              {/* Sections */}
              <View style={styles.card}>
                {(content.sections || []).map((section, index) => (
                  <View key={index} style={{ marginBottom: index < content.sections.length - 1 ? Spacing.lg : 0 }}>
                    <Text style={styles.sectionTitle}>{section.title}</Text>
                    <Text style={styles.sectionContent}>{section.content}</Text>
                  </View>
                ))}
                {content.footer_title && (
                  <View style={{ marginTop: Spacing.lg }}>
                    <Text style={styles.sectionTitle}>{content.footer_title}</Text>
                    <Text style={styles.sectionContent}>{content.footer_content}</Text>
                  </View>
                )}
              </View>

              <Text style={styles.copyright}>© 2026 Zynkly Private Limited. All Rights Reserved.</Text>

              <View style={{ height: Spacing.xl }} />
            </ScrollView>
          )}

          {/* Bottom Close Button */}
          <TouchableOpacity style={styles.bottomCloseBtn} onPress={onClose}>
            <Text style={styles.bottomCloseText}>Close</Text>
          </TouchableOpacity>

        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '90%',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
  },
  handle: {
    width: 40, height: 4,
    backgroundColor: Colors.border,
    borderRadius: Radius.full,
    alignSelf: 'center',
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  headerTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  closeBtn: {
    width: 32, height: 32,
    backgroundColor: Colors.surface,
    borderRadius: Radius.full,
    alignItems: 'center', justifyContent: 'center',
  },
  closeText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  scrollContent: {
    paddingBottom: Spacing.md,
  },
  // Loading & Error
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
    paddingVertical: Spacing.lg,
  },
  heroIcon: {
    width: 64, height: 64,
    backgroundColor: Colors.primaryLight,
    borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  heroTitle: {
    fontSize: 18,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: 4,
    textAlign: 'center',
  },
  heroSub: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
  // Card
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
    marginTop: Spacing.md,
  },
  // Bottom Close
  bottomCloseBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  bottomCloseText: {
    color: Colors.white,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
});