import { supabase } from '../../services/supabase';
import CustomPopup from '../../components/ui/CustomPopup';
import { ArrowLeftIcon, LocationDotIcon, BoltIcon, CalendarDaysIcon, ShieldIcon } from '../../constants/Icons';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState, useEffect } from 'react';
import RazorpayCheckout from 'react-native-razorpay';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../constants/theme';
import useCartStore from '../../store/cartStore';
import useBookingStore from '../../store/bookingStore';
import useAuthStore from '../../store/authStore';
import useAddressStore from '../../store/addressStore';
import { generateOTP } from '../../services/bookingService';
import { getConfig } from '../../services/configService';

export default function CheckoutScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [convenienceFee, setConvenienceFee] = useState(0);
  const [popup, setPopup] = useState({ visible: false, type: '', title: '', message: '' });
  const showPopup = (type, title, message) => setPopup({ visible: true, type, title, message });
  const closePopup = () => setPopup({ visible: false, type: '', title: '', message: '' });
  const { scheduleType, scheduledAt } = useLocalSearchParams();

  const items = useCartStore(state => state.items);
  const getTotalPrice = useCartStore(state => state.getTotalPrice);
  const clearCart = useCartStore(state => state.clearCart);
  const createNewBooking = useBookingStore(state => state.createNewBooking);
  const user = useAuthStore(state => state.user);
  const selectedAddress = useAddressStore(state => state.selectedAddress);

  const itemTotal = getTotalPrice();
  const grandTotal = itemTotal + convenienceFee;

  useEffect(() => {
    getConfig('convenience_fee').then(val => {
      if (val !== null) setConvenienceFee(Number(val));
    });
  }, []);

  const handlePay = async () => {
    if (!selectedAddress?.full_address) {
      showPopup('warning', 'Address Required', 'Please select a delivery address from the cart screen.');
      return;
    }

    // Check if address pincode is serviceable
    if (selectedAddress?.pincode) {
      const { data } = await supabase
        .from('serviceable_pincodes')
        .select('pincode')
        .eq('pincode', selectedAddress.pincode)
        .eq('is_active', true)
        .single();

      if (!data) {
        showPopup('warning', 'Not Available', 'Sorry, Zynkly is not available at pincode ' + selectedAddress.pincode + ' yet. Please choose a different address.');
        return;
      }
    }

    setLoading(true);

    const options = {
      description: 'Zynkly Cleaning Service',
      image: 'https://your-logo-url.com/icon.png',
      currency: 'INR',
      key: process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID,
      amount: grandTotal * 100, // Razorpay takes amount in paise
      name: 'Zynkly',
      prefill: {
        email: user?.email || '',
        contact: user?.phone || '',
        name: user?.user_metadata?.name || user?.email || '',
      },
      theme: { color: Colors.primary },
    };

    try {
      const paymentData = await RazorpayCheckout.open(options);

      // Payment successful — create booking
      const otp = generateOTP();
      const serviceIds = items.map(item => item.id);

      const bookingData = {
        user_id: user.id,
        service_ids: serviceIds,
        address: selectedAddress.full_address,
        status: 'PENDING',
        otp: otp,
        total_amount: grandTotal,
        payment_id: paymentData.razorpay_payment_id,
        schedule_type: scheduleType || 'asap',
        scheduled_at: scheduledAt || null,
      };

      const result = await createNewBooking(bookingData);

      if (result.success) {
        clearCart();
        router.push({
          pathname: '/(customer)/booking-confirmed',
          params: {
            bookingId: result.data.id,
            otp: otp,
            totalAmount: grandTotal,
            serviceNames: items.map(i => i.name).join(', '),
            bookingDate: scheduledAt || new Date().toISOString(),
            address: selectedAddress.full_address,
          },
        });
      } else {
        showPopup('error', 'Booking Failed', result.error || 'Payment was successful but booking creation failed. Please contact support.');
      }
    } catch (error) {
      if (error?.code === 'PAYMENT_CANCELLED' || error?.description?.includes('cancelled') || error?.description?.includes('canceled')) {
        showPopup('info', 'Payment Cancelled', 'You cancelled the payment. No charges were made.');
      } else {
        showPopup('error', 'Payment Failed', 'Something went wrong with the payment. Please try again.');
      }
    }

    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeftIcon size={18} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Order Items */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Order Summary</Text>
          {items.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              <View style={styles.itemLeft}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemQty}>x{item.quantity}</Text>
              </View>
              <Text style={styles.itemPrice}>₹{item.price * item.quantity}</Text>
            </View>
          ))}
        </View>

        {/* Delivery Address */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Delivery Address</Text>
          <View style={styles.addressRow}>
            <LocationDotIcon size={18} color={Colors.primary} />
            <Text style={styles.addressText} numberOfLines={2}>
              {selectedAddress?.full_address || 'No address selected'}
            </Text>
          </View>
        </View>

        {/* Schedule */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Schedule</Text>
          <View style={styles.scheduleRow}>
            {scheduleType === 'later' ? <CalendarDaysIcon size={20} color={Colors.primary} /> : <BoltIcon size={20} color={Colors.primary} />}
            <Text style={styles.scheduleText}>
              {scheduleType === 'later' && scheduledAt
                ? new Date(scheduledAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                : 'ASAP — Within 45 mins'}
            </Text>
          </View>
        </View>

        {/* Payment Breakdown */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Payment Details</Text>
          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Item Total</Text>
            <Text style={styles.paymentValue}>₹{itemTotal}</Text>
          </View>
          {convenienceFee > 0 && (
            <View style={styles.paymentRow}>
              <Text style={styles.paymentLabel}>Convenience Fee</Text>
              <Text style={styles.paymentValue}>₹{convenienceFee}</Text>
            </View>
          )}
          <View style={styles.divider} />
          <View style={styles.paymentRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>₹{grandTotal}</Text>
          </View>
        </View>

        {/* Secure Badge */}
        <View style={styles.secureBadge}>
          <ShieldIcon size={16} color={Colors.textMuted} />
          <Text style={styles.secureText}>100% secure payments via Razorpay</Text>
        </View>

      </ScrollView>

      {/* Bottom Pay Button */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.bottomLabel}>TOTAL</Text>
          <Text style={styles.bottomAmount}>₹{grandTotal}</Text>
        </View>
        <TouchableOpacity
          style={[styles.payButton, loading && styles.payButtonDisabled]}
          onPress={handlePay}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <Text style={styles.payButtonText}>Pay ₹{grandTotal} →</Text>
          )}
        </TouchableOpacity>
      </View>
          <CustomPopup
        visible={popup.visible}
        type={popup.type}
        title={popup.title}
        message={popup.message}
        onClose={closePopup}
      />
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
  backIcon: {
    fontSize: 20,
    color: Colors.textPrimary,
  },
  headerTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: 120,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadow.sm,
  },
  cardTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  itemLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  itemName: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
    flex: 1,
  },
  itemQty: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    fontWeight: FontWeight.medium,
  },
  itemPrice: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontWeight: FontWeight.semibold,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  addressIcon: {
    fontSize: 18,
    marginTop: 2,
  },
  addressText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 22,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  scheduleIcon: {
    fontSize: 20,
  },
  scheduleText: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  paymentLabel: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  paymentValue: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.sm,
  },
  totalLabel: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  totalValue: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  secureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
  },
  secureIcon: {
    fontSize: 16,
  },
  secureText: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    ...Shadow.lg,
  },
  bottomLabel: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    letterSpacing: 1,
  },
  bottomAmount: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  payButton: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.full,
    alignItems: 'center',
    minWidth: 160,
  },
  payButtonDisabled: {
    backgroundColor: Colors.textMuted,
  },
  payButtonText: {
    color: Colors.white,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
});