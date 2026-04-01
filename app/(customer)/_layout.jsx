import { Tabs } from 'expo-router';
import { Colors } from '../../constants/theme';
import { HouseIcon, CalendarCheckIcon, LocationDotIcon, CircleUserIcon } from '../../constants/Icons';

export default function CustomerLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
          height: 60,
          paddingBottom: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => (
            <HouseIcon size={28} color={color} />
          ),
        }}
      />
      
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Bookings',
          tabBarIcon: ({ color }) => (
            <CalendarCheckIcon size={28} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="booking-tracking"
        options={{
          title: 'Track',
          tabBarIcon: ({ color }) => (
            <LocationDotIcon size={28} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => (
            <CircleUserIcon size={28} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{ href: null }}
      />
      {/* Hide these from bottom tabs */}
      <Tabs.Screen
        name="booking-history"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="service-detail"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="checkout"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="help-support"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="privacy-policy"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="terms-conditions"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="booking-confirmed"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="review"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="booking-detail"
        options={{ href: null }}
      />
    </Tabs>
  );
}