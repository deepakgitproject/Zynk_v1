import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-url-polyfill/auto';
import useAuthStore from '../store/authStore';
import { supabase } from '../services/supabase';
import { sendLocalNotification } from '../services/notificationService';

export default function RootLayout() {
  const initialize = useAuthStore(state => state.initialize);
  const user = useAuthStore(state => state.user);

  useEffect(() => {
    initialize();
  }, []);

  // Listen for booking updates and send notifications
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('booking-notifications')
      .on('postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'bookings', filter: `user_id=eq.${user.id}` },
        (payload) => {
          const updated = payload.new;
          const old = payload.old;

          // Cleaner assigned
          if (updated.cleaner_id && !old.cleaner_id) {
            sendLocalNotification(
              'Cleaner Assigned! 🧹',
              'A cleaner has been assigned to your booking. Check the tracking page for details.'
            );
          }

          // Status changes
          if (updated.status !== old.status) {
            const messages = {
              ASSIGNED: 'Your booking has been assigned to a cleaner.',
              IN_PROGRESS: 'Your cleaner has started working! 🏠',
              COMPLETED: 'Your cleaning is complete! Please leave a review. ⭐',
              CANCELLED: 'Your booking has been cancelled.',
            };
            const msg = messages[updated.status];
            if (msg && updated.status !== 'ASSIGNED') {
              sendLocalNotification(`Booking ${updated.status}`, msg);
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" backgroundColor="transparent" translucent />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(customer)" />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}