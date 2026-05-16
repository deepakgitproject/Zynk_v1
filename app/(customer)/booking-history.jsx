import { ArrowLeftIcon, CalendarCheckIcon } from '../../constants/Icons';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../constants/theme';
import useAuthStore from '../../store/authStore';
import useBookingStore from '../../store/bookingStore';

const FILTERS = [
  { label: 'All', value: 'All' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Assigned', value: 'ASSIGNED' },
  { label: 'In Progress', value: 'IN_PROGRESS' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

export default function BookingHistoryScreen() {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState('All');

  const user = useAuthStore(state => state.user);
  const signOut = useAuthStore(state => state.signOut);
  const bookings = useBookingStore(state => state.bookings);
  const loadUserBookings = useBookingStore(state => state.loadUserBookings);
  const isLoading = useBookingStore(state => state.isLoading);

  useFocusEffect(
    useCallback(() => {
      if (user) {
        loadUserBookings(user.id);
      }
    }, [user])
  );

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/welcome');
  };

  const filteredBookings = bookings.filter(booking => {
    if (activeFilter === 'All') return true;
    return booking.status === activeFilter;
  });

  const getStatusStyle = (status) => {
    switch (status) {
      case 'COMPLETED':
        return { bg: '#E8F5E9', color: '#2E7D32' };
      case 'CANCELLED':
        return { bg: '#FFEBEE', color: '#C62828' };
      case 'PENDING':
        return { bg: '#FFF8E1', color: '#F57F17' };
      case 'ASSIGNED':
        return { bg: Colors.primaryLight, color: Colors.primary };
      default:
        return { bg: Colors.background, color: Colors.textSecondary };
    }
  };

  return (
    <SafeAreaView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.replace('/(customer)/profile')}
        >
          <ArrowLeftIcon size={18} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Booking History</Text>
        <View style={{ width: 38 }} />
        
      </View>

      {/* Filter Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filtersContainer}
        contentContainerStyle={styles.filtersContent}
      >
        {FILTERS.map((filter) => (
          <TouchableOpacity
            key={filter.value}
            style={[
              styles.filterTab,
              activeFilter === filter.value && styles.filterTabActive,
            ]}
            onPress={() => setActiveFilter(filter.value)}
          >
            <Text style={[
              styles.filterText,
              activeFilter === filter.value && styles.filterTextActive,
            ]}>{filter.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Loading State */}
      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading bookings...</Text>
        </View>
      )}

      {/* Bookings List */}
      {!isLoading && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        >
          {filteredBookings.length === 0 ? (
            <View style={styles.emptyContainer}>
              <CalendarCheckIcon size={56} color={Colors.textMuted} />
              <Text style={styles.emptyTitle}>No bookings found</Text>
              <Text style={styles.emptySubtitle}>
                You have no {activeFilter.toLowerCase()} bookings
              </Text>
            </View>
          ) : (
            filteredBookings.map((booking) => {
              const statusStyle = getStatusStyle(booking.status);
              return (
                <View key={booking.id} style={styles.bookingCard}>

                  {/* Status Badge */}
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: statusStyle.bg }
                  ]}>
                    <Text style={[
                      styles.statusText,
                      { color: statusStyle.color }
                    ]}>{booking.status.replace('_', ' ')}</Text>
                  </View>

                  {/* Service Row */}
                  <View style={styles.serviceRow}>
                    <View style={styles.serviceInfo}>
                      <Text style={styles.serviceName}>
                        {booking.services?.map(s => s.name).join(', ')}
                      </Text>
                      <Text style={styles.serviceDate}>
                        {new Date(booking.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </Text>
                      <Text style={styles.serviceAmount}>
                        ₹{booking.total_amount}
                      </Text>
                    </View>
                    {/* <Image
                      source={require('../../assets/hero.jpg')}
                      style={styles.serviceImage}
                      resizeMode="cover"
                    /> */}
                  </View>

                  {/* Divider */}
                  <View style={styles.divider} />

                  {/* Bottom Row */}
                  <View style={styles.bottomRow}>
                    <Text style={styles.bookingId}>
                      ID: {booking.id.slice(0, 8).toUpperCase()}
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      {!['COMPLETED', 'CANCELLED'].includes(booking.status) && (
                        <TouchableOpacity
                          style={styles.trackButton}
                          onPress={() => router.push({
                            pathname: '/(customer)/booking-tracking',
                            params: { bookingId: booking.id }
                          })}
                        >
                          <Text style={styles.trackText}>Track</Text>
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity
                        style={styles.detailsButton}
                        onPress={() => router.push({
                          pathname: '/(customer)/booking-detail',
                          params: { bookingId: booking.id }
                        })}
                      >
                        <Text style={styles.detailsText}>Details</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                </View>
              );
            })
          )}
        </ScrollView>
      )}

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
  signOutButton: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    backgroundColor: Colors.error,
    borderRadius: Radius.full,
  },
  signOutText: {
    color: Colors.white,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
  },
  filtersContainer: {
    maxHeight: 56,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  filtersContent: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  filterTab: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterTabActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  filterTextActive: {
    color: Colors.white,
    fontWeight: FontWeight.semibold,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  loadingText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  listContent: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: Spacing.md,
  },
  emptyIcon: {
    fontSize: 56,
  },
  emptyTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  emptySubtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  bookingCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    ...Shadow.sm,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.sm,
    marginBottom: 6,
  },
  statusText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    letterSpacing: 0.5,
  },
  serviceRow: {
    flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  marginBottom: Spacing.sm,
  },
  serviceInfo: {
    flex: 1,
    gap: 2,
  },
  serviceName: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  serviceDate: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  serviceAmount: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
  // serviceImage: {
  //   width: 80,
  //   height: 80,
  //   borderRadius: Radius.md,
  // },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginBottom: Spacing.xs,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bookingId: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    fontWeight: FontWeight.medium,
  },
  detailsButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  detailsText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  trackButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
  },
  trackText: {
    fontSize: FontSize.sm,
    color: Colors.white,
    fontWeight: FontWeight.semibold,
  },
});