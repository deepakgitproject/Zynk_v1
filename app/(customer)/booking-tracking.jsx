import { ArrowLeftIcon, CalendarCheckIcon, LocationDotIcon, CircleUserIcon, StarIcon, EraserIcon, MapPinIcon, ClockIcon, ChevronRightIcon } from '../../constants/Icons';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { useState, useEffect, useCallback } from 'react';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../constants/theme';
import { getBookingCleaner } from '../../services/cleanerService';
import { fetchActiveBookings } from '../../services/bookingService';
import { supabase } from '../../services/supabase';
import useAuthStore from '../../store/authStore';

// Format status: "IN_PROGRESS" → "IN PROGRESS"
const formatStatus = (status) => status?.replace('_', ' ') || '';

// Status badge colors
const getStatusStyle = (status) => {
  switch (status) {
    case 'PENDING': return { bg: '#FFF3E0', text: '#F57C00' };
    case 'ASSIGNED': return { bg: '#E3F2FD', text: '#1976D2' };
    case 'IN_PROGRESS': return { bg: '#E8F5E9', text: '#2E7D32' };
    default: return { bg: Colors.primaryLight, text: Colors.primary };
  }
};

export default function BookingTrackingScreen() {
  const router = useRouter();
  const { bookingId: paramBookingId } = useLocalSearchParams();
  const user = useAuthStore(state => state.user);

  // View modes: 'loading' | 'empty' | 'list' | 'detail'
  const [viewMode, setViewMode] = useState('loading');
  const [activeBookings, setActiveBookings] = useState([]);
  const [selectedBookingId, setSelectedBookingId] = useState(paramBookingId || null);
  const [booking, setBooking] = useState(null);
  const [cleaner, setCleaner] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Re-fetch every time the tab is focused (so new bookings appear automatically)
  useFocusEffect(
    useCallback(() => {
      if (!user?.id) {
        setViewMode('empty');
        return;
      }

      // Always load ALL active bookings so the list & back button work correctly.
      // If a specific bookingId was passed via params, also jump to its detail.
      loadActiveBookings(paramBookingId || null);
    }, [user?.id, paramBookingId])
  );

  // Real-time subscription for ALL of this user's bookings
  // Catches new bookings, cleaner assignments, and status changes instantly
  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel(`user-bookings-${user.id}`)
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'bookings', filter: `user_id=eq.${user.id}` },
        (payload) => {
          // If we're viewing a specific booking's detail, refresh it
          if (selectedBookingId && payload.new?.id === selectedBookingId) {
            loadBookingDetail(selectedBookingId);
          }
          // Refresh the active bookings list silently (no loading spinner)
          silentRefreshList();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, selectedBookingId]);

  // Fetch user's active bookings (for list view or empty state)
  const loadActiveBookings = async (jumpToId = null) => {
    setViewMode('loading');
    const result = await fetchActiveBookings(user.id);

    if (!result.success) {
      console.error('Failed to load active bookings:', result.error);
      setViewMode('empty');
      return;
    }

    const bookings = result.data;
    setActiveBookings(bookings); // Always store the full list (fixes back-button)

    if (jumpToId) {
      // A specific booking was requested — show its detail
      setSelectedBookingId(jumpToId);
      loadBookingDetail(jumpToId);
    } else if (bookings.length === 0) {
      setViewMode('empty');
    } else if (bookings.length === 1) {
      // Only one active — go straight to detail view
      setSelectedBookingId(bookings[0].id);
      loadBookingDetail(bookings[0].id);
    } else {
      // Multiple active — show the picker list
      setViewMode('list');
    }
  };

  // Silent list refresh (no loading spinner) — used by real-time listener
  const silentRefreshList = async () => {
    const result = await fetchActiveBookings(user.id);
    if (result.success) {
      setActiveBookings(result.data);
      if (result.data.length === 0 && viewMode === 'list') {
        setViewMode('empty');
      }
    }
  };

  // Pull-to-refresh handler for the list view
  const onRefreshList = async () => {
    setRefreshing(true);
    const result = await fetchActiveBookings(user.id);
    if (result.success) {
      setActiveBookings(result.data);
      if (result.data.length === 0) setViewMode('empty');
    }
    setRefreshing(false);
  };

  // Fetch full details (booking + cleaner) for a specific booking
  const loadBookingDetail = async (id) => {
    setViewMode('loading');
    const result = await getBookingCleaner(id);

    if (result.success && result.data) {
      setBooking(result.data);
      setCleaner(result.data.cleaner || null);
      setViewMode('detail');
    } else {
      // Booking vanished or error — go back to list/empty
      loadActiveBookings();
    }
  };

  // User tapped a booking in the list view
  const handleSelectBooking = (id) => {
    setSelectedBookingId(id);
    loadBookingDetail(id);
  };

  // User tapped back from detail view to list
  const handleBackToList = () => {
    setBooking(null);
    setCleaner(null);
    setSelectedBookingId(null);
    // Clear URL param so re-focusing the tab doesn't jump back to detail
    router.setParams({ bookingId: '' });
    loadActiveBookings();
  };

  // ============================================
  // RENDER — different UI for each view mode
  // ============================================

  // LOADING STATE
  if (viewMode === 'loading') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Track Bookings</Text>
        </View>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // EMPTY STATE — no active bookings
  if (viewMode === 'empty') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Track Bookings</Text>
        </View>
        <View style={styles.centerContainer}>
          <View style={styles.emptyIconBox}>
            <CalendarCheckIcon size={48} color={Colors.primary} />
          </View>
          <Text style={styles.emptyTitle}>No active bookings</Text>
          <Text style={styles.emptySubtitle}>
            Book a cleaning service and{'\n'}track it live from here
          </Text>
          <TouchableOpacity style={styles.browseButton} onPress={() => router.push('/(customer)/home')}>
            <Text style={styles.browseButtonText}>Browse Services</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.historyLink}
            onPress={() => router.push('/(customer)/booking-history')}
          >
            <ClockIcon size={14} color={Colors.textSecondary} />
            <Text style={styles.historyLinkText}>View Booking History</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // LIST STATE — multiple active bookings, let user pick
  if (viewMode === 'list') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Active Bookings</Text>
        </View>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: Spacing.md }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefreshList} colors={[Colors.primary]} tintColor={Colors.primary} />
          }
        >
          <Text style={styles.listSubtitle}>
            You have {activeBookings.length} active bookings. Tap one to track.
          </Text>

          {activeBookings.map((item) => {
            const statusStyle = getStatusStyle(item.status);
            return (
              <TouchableOpacity
                key={item.id}
                style={styles.bookingListCard}
                onPress={() => handleSelectBooking(item.id)}
              >
                <View style={styles.bookingListLeft}>
                  <View style={styles.bookingIdRow}>
                    <Text style={styles.bookingListId}>#{item.id.slice(0, 8).toUpperCase()}</Text>
                    <View style={[styles.listStatusBadge, { backgroundColor: statusStyle.bg }]}>
                      <Text style={[styles.listStatusText, { color: statusStyle.text }]}>
                        {formatStatus(item.status)}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.bookingListRow}>
                    <LocationDotIcon size={12} color={Colors.textMuted} />
                    <Text style={styles.bookingListAddress} numberOfLines={1}>
                      {item.address}
                    </Text>
                  </View>
                  <View style={styles.bookingListRow}>
                    <Text style={styles.bookingListAmount}>₹{item.total_amount}</Text>
                    <Text style={styles.bookingListDot}>•</Text>
                    <Text style={styles.bookingListDate}>
                      {new Date(item.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </Text>
                  </View>
                </View>
                <ChevronRightIcon size={16} color={Colors.textMuted} />
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // DETAIL STATE — showing one specific booking
  return (
    <SafeAreaView style={styles.container}>

      {/* Header — only show back button if user came from list */}
      <View style={styles.header}>
        {activeBookings.length > 1 ? (
          <TouchableOpacity style={styles.backButton} onPress={handleBackToList}>
            <ArrowLeftIcon size={18} color={Colors.textPrimary} />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 38 }} />
        )}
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
            <TouchableOpacity style={styles.refreshButton} onPress={() => loadBookingDetail(selectedBookingId)}>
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
              <Text style={styles.statusText}>{formatStatus(booking?.status)}</Text>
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
  headerTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.textPrimary },

  // Center container (for loading + empty)
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  loadingText: { fontSize: FontSize.md, color: Colors.textSecondary },

  // Empty state
  emptyIconBox: {
    width: 88, height: 88,
    backgroundColor: Colors.primaryLight,
    borderRadius: 28,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  emptyTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  emptySubtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  browseButton: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.full,
    marginTop: Spacing.sm,
  },
  browseButtonText: {
    color: Colors.white,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  historyLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  historyLinkText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
    textDecorationLine: 'underline',
  },

  // List view
  listSubtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  bookingListCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Shadow.sm,
  },
  bookingListLeft: { flex: 1, gap: 4 },
  bookingIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 2,
  },
  bookingListId: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  listStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  listStatusText: {
    fontSize: 10,
    fontWeight: FontWeight.bold,
    letterSpacing: 0.5,
  },
  bookingListRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bookingListAddress: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  bookingListAmount: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
  bookingListDot: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
  bookingListDate: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },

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
  mapText: { fontSize: FontSize.md, color: Colors.primary, fontWeight: FontWeight.semibold },
  mapSubText: { fontSize: FontSize.sm, color: Colors.textSecondary },
});