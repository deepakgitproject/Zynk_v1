import { ArrowLeftIcon, EraserIcon, CalendarCheckIcon, BoltIcon, CalendarDaysIcon, LocationDotIcon, CircleUserIcon, StarIcon, LockIcon } from '../../constants/Icons';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState, useEffect } from 'react';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../constants/theme';
import { getBookingCleaner } from '../../services/cleanerService';

export default function BookingDetailScreen() {
  const router = useRouter();
  const { bookingId } = useLocalSearchParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (bookingId) loadBooking();
  }, [bookingId]);

  const loadBooking = async () => {
    setLoading(true);
    const result = await getBookingCleaner(bookingId);
    if (result.success) setBooking(result.data);
    setLoading(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'COMPLETED': return { bg: '#E8F5E9', color: '#2E7D32' };
      case 'CANCELLED': return { bg: '#FFEBEE', color: '#C62828' };
      case 'PENDING': return { bg: '#FFF8E1', color: '#F57F17' };
      case 'ASSIGNED': return { bg: Colors.primaryLight, color: Colors.primary };
      case 'IN_PROGRESS': return { bg: '#E3F2FD', color: '#1565C0' };
      default: return { bg: Colors.background, color: Colors.textSecondary };
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeftIcon size={18} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Booking Details</Text>
          <View style={{ width: 38 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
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
          <Text style={styles.headerTitle}>Booking Details</Text>
          <View style={{ width: 38 }} />
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.errorText}>Booking not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const statusStyle = getStatusColor(booking.status);

  return (
    <SafeAreaView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeftIcon size={18} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Booking Details</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Status Banner */}
        <View style={[styles.statusBanner, { backgroundColor: statusStyle.bg }]}>
          <Text style={[styles.statusText, { color: statusStyle.color }]}>
            {booking.status.replace('_', ' ')}
          </Text>
          <Text style={[styles.bookingIdText, { color: statusStyle.color }]}>
            #{booking.id.slice(0, 8).toUpperCase()}
          </Text>
        </View>

        {/* Service Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Services</Text>
          {booking.services?.map((service, index) => (
            <View key={index} style={styles.serviceRow}>
              <Image
                source={service.image_url ? { uri: service.image_url } : require('../../assets/hero.jpg')}
                style={styles.serviceImage}
                resizeMode="cover"
              />
              <View style={styles.serviceInfo}>
                <Text style={styles.serviceName}>{service.name}</Text>
                <Text style={styles.servicePrice}>₹{service.price}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Booking Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Booking Info</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Date</Text>
            <Text style={styles.infoValue}>
              {new Date(booking.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Address</Text>
            <Text style={styles.infoValue} numberOfLines={3}>{booking.address}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Schedule</Text>
            <Text style={styles.infoValue}>{booking.schedule_type === 'asap' ? 'ASAP' : 'Scheduled'}</Text>
          </View>
          {booking.scheduled_at && (
            <>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Scheduled At</Text>
                <Text style={styles.infoValue}>
                  {new Date(booking.scheduled_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} •{' '}
                  {new Date(booking.scheduled_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            </>
          )}
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>OTP</Text>
            <Text style={styles.infoValue}>{booking.otp}</Text>
          </View>
        </View>

        {/* Cleaner Info */}
        {booking.cleaner && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Assigned Cleaner</Text>
            <View style={styles.cleanerCard}>
              <View style={styles.cleanerAvatar}>
                <CircleUserIcon size={28} color={Colors.primary} />
              </View>
              <View style={styles.cleanerInfo}>
                <Text style={styles.cleanerName}>{booking.cleaner.name}</Text>
                <Text style={styles.cleanerMeta}>{booking.cleaner.rating} • {booking.cleaner.experience}</Text>
                <Text style={styles.cleanerJobs}>{booking.cleaner.total_jobs} jobs completed</Text>
              </View>
            </View>
          </View>
        )}

        {/* Payment Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Total Amount</Text>
            <Text style={styles.totalAmount}>₹{booking.total_amount}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Payment Status</Text>
            <Text style={styles.infoValue}>{booking.payment_id ? 'Paid' : 'Pending'}</Text>
          </View>
        </View>

        {/* Track Button - only if assigned */}
        {(booking.status === 'ASSIGNED' || booking.status === 'IN_PROGRESS') && (
        <TouchableOpacity
            style={styles.trackButton}
            onPress={() => router.push({
            pathname: '/(customer)/booking-tracking',
            params: { bookingId: booking.id }
            })}
        >
            <Text style={styles.trackButtonText}>Track Booking</Text>
        </TouchableOpacity>
        )}

            {/* Review Button - only if completed */}
            {booking.status === 'COMPLETED' && (
            <TouchableOpacity
                style={styles.trackButton}
                onPress={() => router.push({
                pathname: '/(customer)/review',
                params: {
                    bookingId: booking.id,
                    cleanerName: booking.cleaner?.name,
                    cleanerRating: booking.cleaner?.rating,
                }
                })}
            >
                <Text style={styles.trackButtonText}>Leave a Review</Text>
            </TouchableOpacity>
            )}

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
  backIcon: { fontSize: 20, color: Colors.textPrimary },
  headerTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { fontSize: FontSize.md, color: Colors.textSecondary },
  statusBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    margin: Spacing.md,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
  },
  statusText: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, letterSpacing: 1 },
  bookingIdText: { fontSize: FontSize.md, fontWeight: FontWeight.semibold },
  section: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    ...Shadow.sm,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  serviceRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.sm },
  serviceImage: { width: 60, height: 60, borderRadius: Radius.md },
  serviceInfo: { flex: 1, justifyContent: 'center' },
  serviceName: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  servicePrice: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.medium },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingVertical: Spacing.sm },
  infoLabel: { fontSize: FontSize.sm, color: Colors.textSecondary, width: 100 },
  infoValue: { flex: 1, fontSize: FontSize.sm, color: Colors.textPrimary, fontWeight: FontWeight.medium, textAlign: 'right' },
  totalAmount: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.primary },
  divider: { height: 1, backgroundColor: Colors.border },
  cleanerCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  cleanerAvatar: {
    width: 52, height: 52,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.full,
    alignItems: 'center', justifyContent: 'center',
  },
  cleanerAvatarText: { fontSize: 28 },
  cleanerInfo: { flex: 1 },
  cleanerName: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  cleanerMeta: { fontSize: FontSize.sm, color: Colors.textSecondary },
  cleanerJobs: { fontSize: FontSize.xs, color: Colors.textMuted },
  trackButton: {
    marginHorizontal: Spacing.md,
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  trackButtonText: { color: Colors.white, fontSize: FontSize.lg, fontWeight: FontWeight.semibold },
});