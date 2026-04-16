import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Tabs } from 'expo-router';
import { Colors } from '../../constants/theme';
import { View, Text } from 'react-native';
import { HouseIcon, CartIcon, LocationDotIcon, CircleUserIcon } from '../../constants/Icons';
import useCartStore from '../../store/cartStore';

// Cart icon with reactive badge — subscribes to cart store changes
function CartTabIcon({ color }) {
  // This properly subscribes to cart changes and re-renders when items change
  const itemCount = useCartStore(state => state.items.reduce((sum, item) => sum + item.quantity, 0));

  return (
    <View style={{ position: 'relative' }}>
      <CartIcon size={28} color={color} />
      {itemCount > 0 && (
        <View style={{
          position: 'absolute',
          top: -4,
          right: -8,
          backgroundColor: '#EF4444',
          borderRadius: 10,
          minWidth: 18,
          height: 18,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 4,
        }}>
          <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '700' }}>{itemCount}</Text>
        </View>
      )}
    </View>
  );
}

export default function CustomerLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
          // Dynamic height: base 54px for icons/labels + phone's bottom safe area
          height: 54 + insets.bottom,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 12,
          paddingTop: 4,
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
          title: 'Cart',
          tabBarIcon: ({ color }) => <CartTabIcon color={color} />,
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