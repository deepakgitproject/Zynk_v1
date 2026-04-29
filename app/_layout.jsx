import { useEffect, useRef, useState } from 'react';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-url-polyfill/auto';
import * as Notifications from 'expo-notifications';
import useAuthStore from '../store/authStore';
import { supabase } from '../services/supabase';
import { sendLocalNotification, registerForPushNotifications } from '../services/notificationService';
import { checkAppVersion } from '../services/versionCheck';
import UpdateScreen from '../components/ui/UpdateScreen';
export default function RootLayout() {
  const router = useRouter();
  const initialize = useAuthStore(state => state.initialize);
  const user = useAuthStore(state => state.user);

  // Version check state — holds the result from checkAppVersion()
  // Stays null if app is up-to-date or check failed (fail-open)
  const [updateInfo, setUpdateInfo] = useState(null);
  const [optionalDismissed, setOptionalDismissed] = useState(false);

  useEffect(() => {
    initialize();
  }, []);

  // Run version check silently in the background after app starts
  // Fail-open: if this errors, user experiences app normally
  useEffect(() => {
    checkAppVersion().then((result) => {
      if (result.status === 'mandatory_update' || result.status === 'optional_update') {
        setUpdateInfo(result);
      }
      // 'up_to_date' and 'check_failed' → do nothing, user continues normally
    });
  }, []);

  // Register for push notifications whenever a user is logged in
  // This runs on every app open for returning users and also handles token rotation
  useEffect(() => {
    if (!user?.id) return;
    registerForPushNotifications(user.id).catch((e) => {
      console.log('Push registration skipped:', e?.message);
    });
  }, [user?.id]);

  // Handle notification taps — navigate to the relevant booking
  useEffect(() => {
    // Case 1: App was already open (or backgrounded) and user tapped a notification
    const responseSubscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response?.notification?.request?.content?.data;
      if (data?.bookingId) {
        router.push(`/(customer)/booking-detail?id=${data.bookingId}`);
      }
    });

    // Case 2: App was killed and user tapped a notification to open it
    // getLastNotificationResponseAsync returns the tap that opened the app (if any)
    Notifications.getLastNotificationResponseAsync().then((response) => {
      const data = response?.notification?.request?.content?.data;
      if (data?.bookingId) {
        // Small delay lets the router finish mounting before we push
        setTimeout(() => {
          router.push(`/(customer)/booking-detail?id=${data.bookingId}`);
        }, 500);
      }
    });

    return () => {
      responseSubscription.remove();
    };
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
              'Cleaner Assigned!',
              'A cleaner has been assigned to your booking. Check the tracking page for details.',
              { bookingId: updated.id }
            );
          }

          // Status changes
          if (updated.status !== old.status) {
            const messages = {
              ASSIGNED: 'Your booking has been assigned to a cleaner.',
              IN_PROGRESS: 'Your cleaner has started working!',
              COMPLETED: 'Your cleaning is complete! Please leave a review.',
              CANCELLED: 'Your booking has been cancelled.',
            };
            const msg = messages[updated.status];
            if (msg && updated.status !== 'ASSIGNED') {
              sendLocalNotification(`Booking ${updated.status}`, msg, { bookingId: updated.id });
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  // Decide whether to show the update screen at all
  const isMandatory = updateInfo?.status === 'mandatory_update';
  const isOptional = updateInfo?.status === 'optional_update' && !optionalDismissed;
  const showUpdateScreen = isMandatory || isOptional;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" backgroundColor="transparent" translucent />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(customer)" />
        </Stack>

        {/* Update Screen — overlays everything when an update is needed */}
        {updateInfo && (
          <UpdateScreen
            visible={showUpdateScreen}
            isMandatory={isMandatory}
            currentVersion={updateInfo.currentVersion}
            targetVersion={updateInfo.minVersion || updateInfo.latestVersion}
            updateUrl={updateInfo.updateUrl}
            onDismiss={() => setOptionalDismissed(true)}
          />
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}