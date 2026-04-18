import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../constants/theme';
import { ArrowLeftIcon, CalendarCheckIcon, GiftIcon, CheckIcon, BellIcon } from '../../constants/Icons';
import useAuthStore from '../../store/authStore';
import { supabase } from '../../services/supabase';

// Helper: time ago
const timeAgo = (dateStr) => {
  if (!dateStr) return '';
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

// Helper: bucket notifications into Today / Yesterday / Earlier
const groupByDate = (items) => {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 86400000;

  const groups = { Today: [], Yesterday: [], Earlier: [] };

  items.forEach((item) => {
    // Items without a time (like static offers) go in Today
    if (!item.time) {
      groups.Today.push(item);
      return;
    }
    const ts = new Date(item.time).getTime();
    if (ts >= startOfToday) groups.Today.push(item);
    else if (ts >= startOfYesterday) groups.Yesterday.push(item);
    else groups.Earlier.push(item);
  });

  // Return only non-empty groups, in display order
  return ['Today', 'Yesterday', 'Earlier']
    .filter((label) => groups[label].length > 0)
    .map((label) => ({ label, items: groups[label] }));
};
// Map booking status to notification info
const statusMap = {
  PENDING: { title: 'Booking Placed', icon: 'calendar', color: Colors.primary },
  ASSIGNED: { title: 'Cleaner Assigned', icon: 'calendar', color: '#1E88E5' },
  IN_PROGRESS: { title: 'Service Started', icon: 'calendar', color: '#F57C00' },
  COMPLETED: { title: 'Service Completed', icon: 'check', color: '#43A047' },
  CANCELLED: { title: 'Booking Cancelled', icon: 'bell', color: Colors.error },
};

const FILTERS = ['All', 'Bookings', 'Offers'];

export default function NotificationsScreen() {
  const router = useRouter();
  const user = useAuthStore(state => state.user);
  const [activeFilter, setActiveFilter] = useState('All');
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (user) loadNotifications();
    }, [user])
  );

  const loadNotifications = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data: bookings } = await supabase
        .from('bookings')
        .select('id, status, total_amount, created_at, scheduled_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);

      if (bookings) {
        const bookingNotifs = bookings.map((b) => {
          const info = statusMap[b.status] || statusMap.PENDING;
          return {
            id: b.id,
            type: 'booking',
            title: info.title,
            message: `Your booking #${b.id.slice(0, 8).toUpperCase()} is ${b.status.toLowerCase().replace('_', ' ')}. Amount: ₹${b.total_amount}`,
            time: b.created_at,
            icon: info.icon,
            iconColor: info.color,
            isNew: (new Date() - new Date(b.created_at)) < 86400000, // less than 24hrs
          };
        });
        setNotifications(bookingNotifs);
      }
    } catch (e) {
      console.log('Notification load error:', e);
    }
    setLoading(false);
  };

  // Offers are static for now (Coming Soon)
  const offerNotifs = [
    {
      id: 'offer-1',
      type: 'offer',
      title: 'Welcome to Zynkly!',
      message: 'Thank you for joining Zynkly. Book your first cleaning service and get a special experience!',
      time: null,
      icon: 'gift',
      iconColor: '#F57C00',
      isNew: true,
    },
  ];

  const allNotifs = [...notifications, ...offerNotifs];

  const filtered = activeFilter === 'All'
    ? allNotifs
    : activeFilter === 'Bookings'
      ? notifications
      : offerNotifs;

  const renderIcon = (icon, color) => {
    switch (icon) {
      case 'calendar': return <CalendarCheckIcon size={20} color={color} />;
      case 'check': return <CheckIcon size={20} color={color} />;
      case 'gift': return <GiftIcon size={20} color={color} />;
      default: return <BellIcon size={20} color={color} />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeftIcon size={18} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={{ width: 38 }} />
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterTab, activeFilter === f && styles.filterTabActive]}
            onPress={() => setActiveFilter(f)}
          >
            <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {loading ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Loading...</Text>
          </View>
        ) : filtered.length === 0 ? (
          <View style={styles.emptyContainer}>
            <BellIcon size={48} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No notifications yet</Text>
            <Text style={styles.emptyText}>You'll see updates about your bookings and offers here.</Text>
          </View>
        ) : (
          groupByDate(filtered).map((group) => (
            <View key={group.label}>
              <Text style={styles.groupHeader}>{group.label.toUpperCase()}</Text>
              {group.items.map((notif) => (
                <TouchableOpacity
                  key={notif.id}
                  activeOpacity={0.7}
                  style={[styles.notifCard, notif.isNew && styles.notifCardNew]}
                  onPress={() => {
                    if (notif.type === 'booking') {
                      router.push(`/(customer)/booking-detail?id=${notif.id}`);
                    }
                    // Offers are static for now — no navigation
                  }}
                >
                  <View style={[styles.notifIconBox, { backgroundColor: `${notif.iconColor}15` }]}>
                    {renderIcon(notif.icon, notif.iconColor)}
                  </View>
                  <View style={styles.notifContent}>
                    <View style={styles.notifTitleRow}>
                      <Text style={styles.notifTitle}>{notif.title}</Text>
                      {notif.isNew && (
                        <View style={styles.newBadge}>
                          <Text style={styles.newBadgeText}>NEW</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.notifMessage} numberOfLines={2}>{notif.message}</Text>
                    {notif.time && (
                      <Text style={styles.notifTime}>{timeAgo(notif.time)}</Text>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ))
        )}

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>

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

  // Filter Tabs
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  filterTab: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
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
    color: '#FFFFFF',
    fontWeight: FontWeight.semibold,
  },

  // Scroll
  scrollContent: {
    paddingHorizontal: Spacing.md,
  },

  // Group header (TODAY / YESTERDAY / EARLIER)
  groupHeader: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontWeight: FontWeight.semibold,
    letterSpacing: 1,
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
  },

  // Notification Card
  notifCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
    ...Shadow.sm,
  },
  notifCardNew: {
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  notifIconBox: {
    width: 44, height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifContent: {
    flex: 1,
  },
  notifTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 4,
  },
  notifTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  newBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  newBadgeText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: FontWeight.bold,
  },
  notifMessage: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 4,
  },
  notifTime: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },

  // Empty
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.md,
  },
  emptyTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  emptyText: {
    fontSize: FontSize.md,
    color: Colors.textMuted,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
  },
});