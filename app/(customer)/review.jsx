import { ArrowLeftIcon, CircleUserIcon, StarIcon } from '../../constants/Icons';
import CustomPopup from '../../components/ui/CustomPopup';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../constants/theme';
import useAuthStore from '../../store/authStore';
import { supabase } from '../../services/supabase';

export default function ReviewScreen() {
  const router = useRouter();
  const { bookingId, cleanerName, cleanerRating } = useLocalSearchParams();
  const [rating, setRating] = useState(4);
  const [review, setReview] = useState('');
  const [loading, setLoading] = useState(false);
  const [popup, setPopup] = useState({ visible: false, type: '', title: '', message: '' });
  const showPopup = (type, title, message) => setPopup({ visible: true, type, title, message });
  const closePopup = () => setPopup({ visible: false, type: '', title: '', message: '' });
  const user = useAuthStore(state => state.user);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('reviews')
        .insert({
          booking_id: bookingId,
          user_id: user.id,
          rating,
          comment: review.trim() || null,
        });

      if (error) throw error;

      // Update booking status to COMPLETED — only if this booking belongs to the current user
      await supabase
        .from('bookings')
        .update({ status: 'COMPLETED' })
        .eq('id', bookingId)
        .eq('user_id', user.id);

      showPopup('success', 'Thank You!', 'Your review has been submitted.');
    } catch (error) {
      showPopup('error', 'Error', error.message);
    }
    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeftIcon size={18} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Rate Your Experience</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>

          {/* All Done */}
          <Text style={styles.allDone}>Job Completed!</Text>
          <Text style={styles.subtitle}>
            How was your experience?
          </Text>

          {/* Cleaner Card */}
          <View style={styles.cleanerCard}>
            <View style={styles.cleanerAvatar}><CircleUserIcon size={28} color={Colors.primary} /></View>
            <View style={styles.cleanerInfo}>
              <Text style={styles.cleanerName}>{cleanerName || 'Your Cleaner'}</Text>
              <Text style={styles.cleanerSpeciality}>Certified Cleaning Specialist</Text>
            </View>
            <View style={styles.cleanerRatingBadge}>
              <Text style={styles.cleanerRatingText}>{cleanerRating || '5.0'}★</Text>
            </View>
          </View>

          {/* Rating Section */}
          <View style={styles.ratingCard}>
            <Text style={styles.ratingTitle}>Rate the service</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => setRating(star)}>
                  <StarIcon size={44} color={star <= rating ? Colors.primary : Colors.border} />
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.ratingLabel}>
              {rating === 1 ? 'Poor' : rating === 2 ? 'Fair' : rating === 3 ? 'Good' : rating === 4 ? 'Very Good' : 'Excellent!'}
            </Text>

            <Text style={styles.reviewLabel}>LEAVE A REVIEW (OPTIONAL)</Text>
            <TextInput
              style={styles.reviewInput}
              placeholder="Tell us more about your experience..."
              placeholderTextColor={Colors.textMuted}
              value={review}
              onChangeText={setReview}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <Text style={styles.submitButtonText}>Submit Review</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.skipButton}
            onPress={() => router.push('/(customer)/home')}
          >
            <Text style={styles.skipText}>Skip for now</Text>
          </TouchableOpacity>

        </View>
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
  backIcon: { fontSize: 20, color: Colors.textPrimary },
  headerTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  content: { padding: Spacing.lg, alignItems: 'center' },
  allDone: { fontSize: FontSize.xxl, fontWeight: FontWeight.extrabold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  subtitle: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', marginBottom: Spacing.lg },
  cleanerCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    gap: Spacing.md,
    ...Shadow.sm,
  },
  cleanerAvatar: {
    width: 52, height: 52,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.full,
    alignItems: 'center', justifyContent: 'center',
  },
  cleanerInfo: { flex: 1 },
  cleanerName: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  cleanerSpeciality: { fontSize: FontSize.sm, color: Colors.textSecondary },
  cleanerRatingBadge: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.sm, paddingVertical: 4,
    borderRadius: Radius.full,
  },
  cleanerRatingText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.bold },
  ratingCard: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    alignItems: 'center',
    ...Shadow.sm,
  },
  ratingTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.md },
  starsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm },
  star: { fontSize: 44 },
  starFilled: { color: Colors.primary },
  starEmpty: { color: Colors.border },
  ratingLabel: { fontSize: FontSize.md, color: Colors.primary, fontWeight: FontWeight.semibold, marginBottom: Spacing.lg },
  reviewLabel: { alignSelf: 'flex-start', fontSize: FontSize.xs, color: Colors.textMuted, letterSpacing: 1, marginBottom: Spacing.sm },
  reviewInput: {
    width: '100%',
    backgroundColor: Colors.background,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    minHeight: 100,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  submitButton: {
    width: '100%',
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  submitButtonDisabled: { backgroundColor: Colors.textMuted },
  submitButtonText: { color: Colors.white, fontSize: FontSize.lg, fontWeight: FontWeight.semibold },
  skipButton: { width: '100%', paddingVertical: Spacing.md, alignItems: 'center' },
  skipText: { color: Colors.textMuted, fontSize: FontSize.md },
});