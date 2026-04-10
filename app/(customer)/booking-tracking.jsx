import { ArrowLeftIcon, CalendarCheckIcon, LocationDotIcon, CircleUserIcon, StarIcon, EraserIcon, MapPinIcon } from '../../constants/Icons';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState, useEffect } from 'react';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../constants/theme';
import { getBookingCleaner } from '../../services/cleanerService';
import { supabase } from '../../services/supabase';

export default function BookingTrackingScreen() {
  const router = useRouter();
  const { bookingId } = useLocalSearchParams();
  const [booking, setBooking] = useState(null);
  const [cleaner, setCleaner] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (bookingId) {
      loadBookingDetails();

      // Listen for real-time changes to this booking
      const channel = supabase
        .channel(`booking-${bookingId}`)
        .on('postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'bookings', filter: `id=eq.${bookingId}` },
          () => {
            loadBookingDetails();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [bookingId]);

  const loadBookingDetails = async () => {
    setLoading(true);
    const result = await getBookingCleaner(bookingId);
    if (result.success) {
      setBooking(result.data);
      setCleaner(result.data.cleaner || null);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeftIcon size={18} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Tracking</Text>
          <View style={{ width: 38 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading booking details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!booking) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeftIcon size={18} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Tracking</Text>
          <View style={{ width: 38 }} />
        </View>
        <View style={styles.loadingContainer}>
          <CalendarCheckIcon size={56} color={Colors.textMuted} />
          <Text style={styles.noBookingTitle}>Booking not found</Text>
          <Text style={styles.noBookingSubtitle}>Please try again from your booking history</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeftIcon size={18} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tracking</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Cleaner Card — shown when assigned */}
        {cleaner ? (
          <View style={styles.cleanerCard}>
            <View style={styles.cleanerLeft}>
              <View style={styles.avatarContainer}>
                <CircleUserIcon size={32} color={Colors.primary} />
                <View style={styles.onlineDot} />
              </View>
              <View style={styles.cleanerInfo}>
                <Text style={styles.cleanerName}>{cleaner.name}</Text>
                <View style={styles.ratingRow}>
                  <StarIcon size={12} color="#F59E0B" />
                  <Text style={styles.ratingText}>{cleaner.rating}</Text>
                  <Text style={styles.dotSeparator}>•</Text>
                  <Text style={styles.jobsText}>{cleaner.total_jobs} jobs done</Text>
                </View>
                <Text style={styles.experience}>{cleaner.experience}</Text>
              </View>
            </View>
            <View style={styles.assignedBadge}>
              <Text style={styles.assignedText}>ASSIGNED</Text>
            </View>
          </View>
        ) : (
          <View style={styles.waitingCard}>
            <EraserIcon size={48} color={Colors.primary} />
            <Text style={styles.waitingTitle}>Waiting for cleaner assignment</Text>
            <Text style={styles.waitingSubtitle}>We'll notify you once a cleaner is assigned to your booking</Text>
            <TouchableOpacity style={styles.refreshButton} onPress={loadBookingDetails}>
              <Text style={styles.refreshText}>↻ Refresh</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* OTP Card — shown only when cleaner is assigned */}
        {cleaner && (
          <View style={styles.otpCard}>
            <Text style={styles.otpTitle}>Share this OTP with your cleaner</Text>
            <View style={styles.otpDigits}>
              {booking?.otp?.toString().split('').map((digit, index) => (
                <View key={index} style={styles.otpDigitBox}>
                  <Text style={styles.otpDigit}>{digit}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.otpHint}>Cleaner will enter this OTP to start the job</Text>
          </View>
        )}

        {/* Booking Info — always shown */}
        <View style={styles.bookingInfoCard}>
          <Text style={styles.bookingInfoTitle}>Booking Details</Text>
          <View style={styles.infoRow}>
            <CalendarCheckIcon size={16} color={Colors.textSecondary} />
            <Text style={styles.infoLabel}>Booking ID</Text>
            <Text style={styles.infoValue}>#{booking?.id?.slice(0, 8).toUpperCase()}</Text>
          </View>
          <View style={styles.infoRow}>
            <LocationDotIcon size={16} color={Colors.textSecondary} />
            <Text style={styles.infoLabel}>Address</Text>
            <Text style={styles.infoValue} numberOfLines={2}>{booking?.address}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoIcon, { fontSize: 14, color: Colors.textSecondary }]}>₹</Text>
            <Text style={styles.infoLabel}>Amount</Text>
            <Text style={styles.infoValue}>₹{booking?.total_amount}</Text>
          </View>
          <View style={styles.infoRow}>
            <CalendarCheckIcon size={16} color={Colors.textSecondary} />
            <Text style={styles.infoLabel}>Status</Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>{booking?.status?.replace('_', ' ')}</Text>
            </View>
          </View>
        </View>

        {/* Map Placeholder */}
        <View style={styles.mapContainer}>
          <View style={styles.mapPlaceholder}>
            <MapPinIcon size={48} color={Colors.primary} />
            <Text style={styles.mapText}>Live tracking coming soon</Text>
            <Text style={styles.mapSubText}>You'll be able to track your cleaner in real time</Text>
          </View>
        </View>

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
  backIcon: { fontSize: 20, color: Colors.textPrimary },
  headerTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.md },
  loadingText: { fontSize: FontSize.md, color: Colors.textSecondary },
  noBookingIcon: { fontSize: 56 },
  noBookingTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  noBookingSubtitle: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', paddingHorizontal: Spacing.xl },

  // Waiting for cleaner
  waitingCard: {
    backgroundColor: Colors.primaryLight,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.md,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  waitingIcon: { fontSize: 48 },
  waitingTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
    textAlign: 'center',
  },
  waitingSubtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  refreshButton: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.full,
  },
  refreshText: {
    fontSize: FontSize.sm,
    color: Colors.white,
    fontWeight: FontWeight.semibold,
  },

  // Cleaner card
  cleanerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.md,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    ...Shadow.md,
  },
  cleanerLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  avatarContainer: { position: 'relative' },
  avatarText: {
    fontSize: 48, width: 64, height: 64,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.full,
    textAlign: 'center', lineHeight: 64,
  },
  onlineDot: {
    position: 'absolute', bottom: 2, right: 2,
    width: 14, height: 14,
    backgroundColor: Colors.success,
    borderRadius: Radius.full,
    borderWidth: 2, borderColor: Colors.white,
  },
  cleanerInfo: { gap: 2 },
  cleanerName: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  starIcon: { fontSize: 12 },
  ratingText: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  dotSeparator: { color: Colors.textMuted, fontSize: FontSize.sm },
  jobsText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  experience: { fontSize: FontSize.xs, color: Colors.textMuted },
  assignedBadge: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  assignedText: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: FontWeight.bold, letterSpacing: 1 },

  // OTP
  otpCard: {
    backgroundColor: Colors.primaryLight,
    marginHorizontal: Spacing.md, marginTop: Spacing.md,
    borderRadius: Radius.xl, padding: Spacing.lg,
    alignItems: 'center', gap: Spacing.md,
  },
  otpTitle: { fontSize: FontSize.md, color: Colors.primary, fontWeight: FontWeight.medium },
  otpDigits: { flexDirection: 'row', gap: Spacing.sm },
  otpDigitBox: {
    width: 44, height: 52,
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    alignItems: 'center', justifyContent: 'center',
    ...Shadow.sm,
  },
  otpDigit: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  otpHint: { fontSize: FontSize.xs, color: Colors.primary, textAlign: 'center' },

  // Booking info
  bookingInfoCard: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.md, marginTop: Spacing.md,
    borderRadius: Radius.xl, padding: Spacing.md,
    gap: Spacing.md, ...Shadow.sm,
  },
  bookingInfoTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  infoIcon: { fontSize: 16, width: 24 },
  infoLabel: { fontSize: FontSize.sm, color: Colors.textSecondary, width: 70 },
  infoValue: { flex: 1, fontSize: FontSize.sm, color: Colors.textPrimary, fontWeight: FontWeight.medium },
  statusBadge: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.sm, paddingVertical: 2,
    borderRadius: Radius.full,
  },
  statusText: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: FontWeight.bold },

  // Map
  mapContainer: {
    marginHorizontal: Spacing.md, marginTop: Spacing.md,
    borderRadius: Radius.xl, overflow: 'hidden',
    height: 180, marginBottom: Spacing.xl, ...Shadow.md,
  },
  mapPlaceholder: {
    flex: 1, backgroundColor: Colors.primaryLight,
    alignItems: 'center', justifyContent: 'center', gap: Spacing.sm,
  },
  mapIcon: { fontSize: 48 },
  mapText: { fontSize: FontSize.md, color: Colors.primary, fontWeight: FontWeight.semibold },
  mapSubText: { fontSize: FontSize.sm, color: Colors.textSecondary },
});