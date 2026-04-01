import { ArrowLeftIcon, CalendarDaysIcon, LocationDotIcon, EraserIcon } from '../../constants/Icons';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import LottieView from 'lottie-react-native';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../constants/theme';

export default function BookingConfirmedScreen() {
  const router = useRouter();
  const { bookingId, otp, totalAmount, serviceNames, bookingDate, address } = useLocalSearchParams();

  const formattedDate = bookingDate
    ? new Date(bookingDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';

  return (
    <SafeAreaView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeftIcon size={18} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Booking Status</Text>
        <View style={{ width: 38 }} />
      </View>

      <View style={styles.content}>

        {/* Lottie Success Animation */}
        <LottieView
          source={require('../../assets/success.json')}
          autoPlay
          loop={false}
          style={styles.lottie}
        />

        {/* Title */}
        <Text style={styles.title}>Booking Confirmed!</Text>
        <Text style={styles.bookingId}>Booking ID: #{bookingId?.slice(0, 8).toUpperCase()}</Text>

        {/* Booking Card */}
        <View style={styles.bookingCard}>
          <View style={styles.bookingInfo}>
            <Text style={styles.bookingService}>{serviceNames}</Text>
            <View style={styles.bookingDetailRow}>
              <CalendarDaysIcon size={14} color={Colors.textSecondary} />
              <Text style={styles.bookingDetailText}>{formattedDate}</Text>
            </View>
            <View style={styles.bookingDetailRow}>
              <LocationDotIcon size={14} color={Colors.textSecondary} />
              <Text style={styles.bookingDetailText} numberOfLines={2}>{address}</Text>
            </View>
            <View style={styles.bookingDetailRow}>
              <Text style={styles.bookingDetailIcon}>₹</Text>
              <Text style={styles.bookingPaid}>Total: ₹{totalAmount}</Text>
            </View>
          </View>
        </View>

        {/* Cleaner Assignment Notice */}
        <View style={styles.noticeCard}>
          <EraserIcon size={32} color={Colors.primary} />
          <Text style={styles.noticeTitle}>A cleaner will be assigned soon</Text>
          <Text style={styles.noticeSubtitle}>You'll receive a notification once your cleaner is on the way</Text>
        </View>

        {/* Buttons */}
        <TouchableOpacity
          style={styles.trackButton}
          onPress={() => router.push({
            pathname: '/(customer)/booking-tracking',
            params: { bookingId }
          })}
        >
          <Text style={styles.trackButtonText}>Track My Booking →</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.homeButton}
          onPress={() => router.push('/(customer)/home')}
        >
          <Text style={styles.homeButtonText}>Back to Home</Text>
        </TouchableOpacity>

      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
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
    width: 38,
    height: 38,
    backgroundColor: Colors.background,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 20,
    color: Colors.textPrimary,
  },
  headerTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  lottie: {
    width: 180,
    height: 180,
    marginBottom: Spacing.sm,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  bookingId: {
    fontSize: FontSize.md,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
    marginBottom: Spacing.lg,
  },
  bookingCard: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    marginBottom: Spacing.md,
    ...Shadow.md,
  },
  bookingInfo: {
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  bookingService: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  bookingDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  bookingDetailIcon: {
    fontSize: 14,
  },
  bookingDetailText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  bookingPaid: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
  noticeCard: {
    width: '100%',
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  noticeIcon: {
    fontSize: 32,
  },
  noticeTitle: {
    fontSize: FontSize.md,
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
    textAlign: 'center',
  },
  noticeSubtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  trackButton: {
    width: '100%',
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  trackButtonText: {
    color: Colors.white,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
  homeButton: {
    width: '100%',
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
  },
  homeButtonText: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
  },
});