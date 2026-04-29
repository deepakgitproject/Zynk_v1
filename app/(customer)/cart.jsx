import { ArrowLeftIcon, LocationDotIcon, BoltIcon, CalendarDaysIcon, ClockIcon, PenIcon, EraserIcon, SearchIcon, CalendarCheckIcon } from '../../constants/Icons';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useState, useEffect, useMemo } from 'react';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../constants/theme';
import useCartStore from '../../store/cartStore';
import useAddressStore from '../../store/addressStore';
import AddressPicker from '../../components/ui/AddressPicker';
import useAuthStore from '../../store/authStore';
import { getConfig } from '../../services/configService';
import CustomPopup from '../../components/ui/CustomPopup';
import { hapticLight, hapticHeavy } from '../../utils/haptics';
import TimeSpinner from '../../components/ui/TimeSpinner';
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const SLOT_BUFFER_MINUTES = 45;
const OPENING_HOUR = 9;  // 9 AM
const CLOSING_HOUR = 21; // 9 PM

// Round a date UP to the next 30-minute mark
const roundUpTo30 = (date) => {
  const d = new Date(date);
  const mins = d.getMinutes();
  if (mins === 0 || mins === 30) return d;
  const next = mins < 30 ? 30 : 60;
  d.setMinutes(next, 0, 0);
  return d;
};

// Compute the minimum selectable time for a given date
const getMinTime = (date) => {
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  const opening = new Date(date);
  opening.setHours(OPENING_HOUR, 0, 0, 0);

  if (!isToday) return opening;

  const buffered = new Date(now.getTime() + SLOT_BUFFER_MINUTES * 60 * 1000);
  const rounded = roundUpTo30(buffered);
  return rounded > opening ? rounded : opening;
};

// Compute the maximum selectable time for a given date
const getMaxTime = (date) => {
  const closing = new Date(date);
  closing.setHours(CLOSING_HOUR, 0, 0, 0);
  return closing;
};

// Check if a day has any bookable time left
const hasSlotsAvailable = (date) => {
  return getMinTime(date) < getMaxTime(date);
};

export default function CartScreen() {
  const router = useRouter();
  const [schedule, setSchedule] = useState('asap');
  const [convenienceFee, setConvenienceFee] = useState(0);
  const [scheduledDate, setScheduledDate] = useState(new Date());
  const [selectedDateTime, setSelectedDateTime] = useState(() => {
    const d = new Date();
    d.setHours(OPENING_HOUR, 0, 0, 0);
    return d;
  });
  const [pendingTime, setPendingTime] = useState(null); // Temp time while picker is open
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [pickerStep, setPickerStep] = useState('date'); // 'date' | 'time'

  const items = useCartStore(state => state.items);
  const increaseQuantity = useCartStore(state => state.increaseQuantity);
  const decreaseQuantity = useCartStore(state => state.decreaseQuantity);
  const getTotalPrice = useCartStore(state => state.getTotalPrice);
  const selectedAddress = useAddressStore(state => state.selectedAddress);
  const addresses = useAddressStore(state => state.addresses);
  const loadAddresses = useAddressStore(state => state.loadAddresses);
  const addAddress = useAddressStore(state => state.addAddress);
  const removeAddress = useAddressStore(state => state.removeAddress);
  const makeDefault = useAddressStore(state => state.makeDefault);
  const setSelectedAddress = useAddressStore(state => state.setSelectedAddress);
  const user = useAuthStore(state => state.user);
  const clearCart = useCartStore(state => state.clearCart);
  const [showAddressPicker, setShowAddressPicker] = useState(false);
  const [popup, setPopup] = useState({ visible: false, type: '', title: '', message: '' });
  const showPopup = (type, title, message) => setPopup({ visible: true, type, title, message });
  const closePopup = () => setPopup({ visible: false, type: '', title: '', message: '' });
  useEffect(() => {
    getConfig('convenience_fee').then(val => {
      if (val !== null) setConvenienceFee(Number(val));
    });
  }, []);
  const itemTotal = getTotalPrice();
  const grandTotal = itemTotal + convenienceFee;

  // Generate next 14 days — skip today if no bookable slots remain
  const selectableDays = useMemo(() => {
    const days = [];
    for (let i = 0; i < 14; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      if (hasSlotsAvailable(d)) {
        days.push(d);
      }
    }
    return days;
  }, []);

  const formatScheduledLabel = () => {
    const dateStr = selectedDateTime.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    const timeStr = selectedDateTime.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
    return dateStr + ' • ' + timeStr;
  };

  const handleDateSelect = (date) => {
    setScheduledDate(date);
    // Set pending time to the earliest available slot for this date
    const minTime = getMinTime(date);
    const newDateTime = new Date(date);
    newDateTime.setHours(minTime.getHours(), minTime.getMinutes(), 0, 0);
    setPendingTime(newDateTime);
    setPickerStep('time');
  };

  const handleTimeConfirm = () => {
    if (pendingTime) {
      setSelectedDateTime(pendingTime);
    }
    setShowDatePicker(false);
    setPickerStep('date');
  };

  const handleScheduleLater = () => {
    setSchedule('later');
    setPickerStep('date');
    setShowDatePicker(true);
  };

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeftIcon size={18} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Cart</Text>
          <View style={{ width: 38 }} />
        </View>
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconBox}>
            <CalendarCheckIcon size={48} color={Colors.primary} />
          </View>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySubtitle}>Browse our services and add{'\n'}what you need to get started</Text>
          <TouchableOpacity style={styles.browseButton} onPress={() => router.push('/(customer)/home')}>
            <Text style={styles.browseButtonText}>Browse Services</Text>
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

  return (
    <SafeAreaView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeftIcon size={18} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleRow}>
          <Text style={styles.headerTitle}>My Cart</Text>
          <View style={styles.itemCountBadge}>
            <Text style={styles.itemCountText}>{items.length} items</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => clearCart()}>
          <EraserIcon size={18} color={Colors.error} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Cart Items */}
        <View style={styles.section}>
          {items.map((item) => (
            <View key={item.id} style={styles.cartItem}>
              <Image
                source={item.image_url ? { uri: item.image_url } : require('../../assets/hero.jpg')}
                style={styles.itemImage}
                contentFit="cover"
                transition={200}
              />
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemPrice}>₹{item.price}</Text>
              </View>
              <View style={styles.quantityContainer}>
                <TouchableOpacity style={styles.quantityButton} onPress={() => { hapticLight(); decreaseQuantity(item.id); }}>
                  <Text style={styles.quantityButtonText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.quantityText}>{item.quantity}</Text>
                <TouchableOpacity style={styles.quantityButton} onPress={() => { hapticLight(); increaseQuantity(item.id); }}>
                  <Text style={styles.quantityButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
          <TouchableOpacity style={styles.addMoreButton} onPress={() => router.push('/(customer)/home')}>
            <Text style={styles.addMoreIcon}>＋</Text>
            <Text style={styles.addMoreText}>Add more services</Text>
          </TouchableOpacity>
        </View>

        {/* Service Address */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Service Address</Text>
            <TouchableOpacity onPress={() => setShowAddressPicker(true)}>
              <Text style={styles.changeText}>Change</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.addressCard}>
            <LocationDotIcon size={20} color={Colors.primary} />
            <View style={styles.addressInfo}>
              <Text style={styles.addressLabel}>{selectedAddress?.label || 'No address selected'}</Text>
              <Text style={styles.addressText}>{selectedAddress?.full_address || 'Please select an address from home screen'}</Text>
            </View>
          </View>
        </View>

        {/* Schedule */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>When do you need it?</Text>
          <View style={styles.scheduleRow}>

            {/* ASAP */}
            <TouchableOpacity
              style={[styles.scheduleOption, schedule === 'asap' && styles.scheduleOptionActive]}
              onPress={() => setSchedule('asap')}
            >
              <BoltIcon size={22} color={schedule === 'asap' ? Colors.primary : Colors.textSecondary} />
              <Text style={[styles.scheduleOptionTitle, schedule === 'asap' && styles.scheduleOptionTitleActive]}>ASAP</Text>
              <Text style={[styles.scheduleOptionSubtitle, schedule === 'asap' && styles.scheduleOptionSubtitleActive]}>Within 45 mins</Text>
            </TouchableOpacity>

            {/* Schedule Later */}
            <TouchableOpacity
              style={[styles.scheduleOption, schedule === 'later' && styles.scheduleOptionActive]}
              onPress={handleScheduleLater}
            >
              <CalendarDaysIcon size={22} color={schedule === 'later' ? Colors.primary : Colors.textSecondary} />
              <Text style={[styles.scheduleOptionTitle, schedule === 'later' && styles.scheduleOptionTitleActive]}>Schedule Later</Text>
              <Text style={[styles.scheduleOptionSubtitle, schedule === 'later' && styles.scheduleOptionSubtitleActive]}>
                {schedule === 'later' ? formatScheduledLabel() : 'Pick date & time'}
              </Text>
            </TouchableOpacity>

          </View>

          {/* Tap to change when scheduled */}
          {schedule === 'later' && (
            <TouchableOpacity style={styles.changeScheduleBtn} onPress={() => { setPickerStep('date'); setShowDatePicker(true); }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <PenIcon size={14} color={Colors.primary} />
                <Text style={styles.changeScheduleText}>Change date or time</Text>
              </View>
            </TouchableOpacity>
          )}
        </View>

        {/* Payment Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Summary</Text>
          <View style={styles.paymentCard}>
            <View style={styles.paymentRow}>
              <Text style={styles.paymentLabel}>Item total</Text>
              <Text style={styles.paymentValue}>₹{itemTotal}</Text>
            </View>
            <View style={styles.paymentRow}>
              <Text style={styles.paymentLabel}>Convenience fee</Text>
              <Text style={styles.paymentValue}>₹{convenienceFee}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.paymentRow}>
              <Text style={styles.grandTotalLabel}>Grand Total</Text>
              <Text style={styles.grandTotalValue}>₹{grandTotal}</Text>
            </View>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.finalTotalLabel}>FINAL TOTAL</Text>
          <Text style={styles.finalTotalValue}>₹{grandTotal}</Text>
        </View>
        <TouchableOpacity
          style={styles.proceedButton}
          onPress={() => {
            hapticHeavy(); // Strong commit-action feedback
            // Block if no address selected
            if (!selectedAddress?.full_address) {
              showPopup('warning', 'Address Required', 'Please select a delivery address before proceeding to payment.');
              return;
            }
            // Block if address has no pincode (can't verify serviceability)
            if (!selectedAddress?.pincode) {
              showPopup('warning', 'Pincode Missing', 'Please edit your address and add a pincode to continue.');
              return;
            }
            router.push({
              pathname: '/(customer)/checkout',
              params: {
                scheduleType: schedule,
                scheduledAt: schedule === 'later'
                  ? selectedDateTime.toISOString()
                  : null,
              }
            });
          }}
        >
          <Text style={styles.proceedButtonText}>Proceed to Pay →</Text>
        </TouchableOpacity>
      </View>
      
      <AddressPicker
        visible={showAddressPicker}
        onClose={() => setShowAddressPicker(false)}
        addresses={addresses}
        onSelect={(addr) => { setSelectedAddress(addr); setShowAddressPicker(false); }}
        onAdd={(addr) => addAddress(user.id, addr)}
        onDelete={(id) => removeAddress(user.id, id)}
        onMakeDefault={(id) => makeDefault(user.id, id)}
      />
      {/* Date Time Picker Modal */}
      <Modal visible={showDatePicker} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.pickerBox}>

            {/* Picker Header */}
            <View style={styles.pickerHeader}>
              <View>
                <Text style={styles.pickerTitle}>
                  {pickerStep === 'date' ? 'Select Date' : 'Select Time'}
                </Text>
                <Text style={styles.pickerSubtitle}>
                  {pickerStep === 'date' ? 'Choose from next 14 days' : 'Drag to pick a time'}
                </Text>
              </View>
              <TouchableOpacity style={styles.pickerCloseBtn} onPress={() => { setShowDatePicker(false); setPickerStep('date'); }}>
                <Text style={styles.pickerCloseText}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Step indicator */}
            <View style={styles.stepRow}>
              <View style={[styles.stepDot, pickerStep === 'date' && styles.stepDotActive]} />
              <View style={styles.stepLine} />
              <View style={[styles.stepDot, pickerStep === 'time' && styles.stepDotActive]} />
            </View>

            {/* Date Grid */}
            {pickerStep === 'date' && (
              <View style={styles.dateGrid}>
                {selectableDays.map((d, i) => {
                  const isSelected = scheduledDate.toDateString() === d.toDateString();
                  const isToday = d.toDateString() === new Date().toDateString();
                  return (
                    <TouchableOpacity
                      key={i}
                      style={[styles.dateCell, isSelected && styles.dateCellActive]}
                      onPress={() => handleDateSelect(d)}
                    >
                      <Text style={[styles.dateCellWeekday, isSelected && styles.dateCellTextActive]}>
                        {isToday ? 'Today' : DAYS[d.getDay()]}
                      </Text>
                      <Text style={[styles.dateCellNum, isSelected && styles.dateCellTextActive]}>
                        {d.getDate()}
                      </Text>
                      <Text style={[styles.dateCellMonth, isSelected && styles.dateCellTextActive]}>
                        {d.toLocaleDateString('en-IN', { month: 'short' })}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* Time Picker */}
            {pickerStep === 'time' && (
              <>
                <Text style={styles.selectedDateLabel}>
                  {scheduledDate.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
                </Text>
                <View style={styles.timePickerContainer}>
                  <TimeSpinner
                    minTime={getMinTime(scheduledDate)}
                    maxTime={getMaxTime(scheduledDate)}
                    value={pendingTime || selectedDateTime}
                    onChange={(date) => setPendingTime(date)}
                  />
                </View>
                <TouchableOpacity style={styles.confirmTimeBtn} onPress={handleTimeConfirm}>
                  <ClockIcon size={16} color={Colors.white} />
                  <Text style={styles.confirmTimeBtnText}>Confirm Time</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.backToDateBtn} onPress={() => setPickerStep('date')}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
                    <ArrowLeftIcon size={14} color={Colors.primary} />
                    <Text style={styles.backToDateText}>Change date</Text>
                  </View>
                </TouchableOpacity>
              </>
            )}

          </View>
        </View>
      </Modal>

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
  emptyIconBox: {
    width: 88, height: 88,
    backgroundColor: Colors.primaryLight,
    borderRadius: 28,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  backButton: {
    width: 38, height: 38,
    backgroundColor: Colors.background,
    borderRadius: Radius.full,
    alignItems: 'center', justifyContent: 'center',
  },
  backIcon: { fontSize: 20, color: Colors.textPrimary },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  headerTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  itemCountBadge: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: Radius.full },
  itemCountText: { color: Colors.white, fontSize: FontSize.xs, fontWeight: FontWeight.semibold },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.md },
  emptyIcon: { fontSize: 64 },
  emptyTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  emptySubtitle: { fontSize: FontSize.md, color: Colors.textSecondary },
  browseButton: { backgroundColor: Colors.primary, paddingVertical: Spacing.md, paddingHorizontal: Spacing.xl, borderRadius: Radius.full, marginTop: Spacing.sm },
  browseButtonText: { color: Colors.white, fontSize: FontSize.md, fontWeight: FontWeight.semibold },
  section: { backgroundColor: Colors.surface, marginHorizontal: Spacing.md, marginTop: Spacing.md, borderRadius: Radius.lg, padding: Spacing.md, ...Shadow.sm },
  cartItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.md },
  itemImage: { width: 70, height: 70, borderRadius: Radius.md },
  itemInfo: { flex: 1 },
  itemName: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary, marginBottom: 4 },
  itemPrice: { fontSize: FontSize.md, color: Colors.primary, fontWeight: FontWeight.medium },
  quantityContainer: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  quantityButton: { width: 30, height: 30, backgroundColor: Colors.background, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border },
  quantityButtonText: { fontSize: FontSize.lg, color: Colors.textPrimary, fontWeight: FontWeight.bold },
  quantityText: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary, minWidth: 20, textAlign: 'center' },
  addMoreButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: Colors.primary, borderStyle: 'dashed', borderRadius: Radius.lg, paddingVertical: Spacing.md, gap: Spacing.sm },
  addMoreIcon: { fontSize: FontSize.lg, color: Colors.primary },
  addMoreText: { fontSize: FontSize.md, color: Colors.primary, fontWeight: FontWeight.medium },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.md },
  addressCard: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md, backgroundColor: Colors.background, borderRadius: Radius.md, padding: Spacing.md },
  addressIcon: { fontSize: 20 },
  addressInfo: { flex: 1 },
  addressLabel: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary, marginBottom: 4 },
  addressText: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20 },
  scheduleRow: { flexDirection: 'row', gap: Spacing.md },
  scheduleOption: { flex: 1, paddingVertical: Spacing.md, borderRadius: Radius.lg, alignItems: 'center', borderWidth: 1.5, borderColor: Colors.border, gap: 4 },
  scheduleOptionActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  scheduleIcon: { fontSize: 22 },
  scheduleOptionTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textSecondary },
  scheduleOptionTitleActive: { color: Colors.primary },
  scheduleOptionSubtitle: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2, textAlign: 'center' },
  scheduleOptionSubtitleActive: { color: Colors.primary },
  changeScheduleBtn: { marginTop: Spacing.md, alignItems: 'center', paddingVertical: Spacing.sm },
  changeScheduleText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.medium },
  paymentCard: { gap: Spacing.sm },
  paymentRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  paymentLabel: { fontSize: FontSize.md, color: Colors.textSecondary },
  paymentValue: { fontSize: FontSize.md, color: Colors.textPrimary, fontWeight: FontWeight.medium },
  divider: { height: 1, backgroundColor: Colors.divider, marginVertical: Spacing.xs },
  grandTotalLabel: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  grandTotalValue: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  bottomBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.primary, ...Shadow.lg },
  finalTotalLabel: { fontSize: FontSize.xs, color: Colors.primaryLight, letterSpacing: 1 },
  finalTotalValue: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.white },
  proceedButton: { backgroundColor: Colors.white, paddingVertical: Spacing.sm, paddingHorizontal: Spacing.lg, borderRadius: Radius.full },
  proceedButtonText: { color: Colors.primary, fontSize: FontSize.md, fontWeight: FontWeight.bold },
  deleteIcon: {
    fontSize: 20,
  },
  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: Spacing.lg },
  pickerBox: { width: '100%', backgroundColor: Colors.surface, borderRadius: 24, padding: Spacing.lg, ...Shadow.lg },
  pickerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.md },
  pickerTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  pickerSubtitle: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  pickerCloseBtn: { width: 32, height: 32, backgroundColor: Colors.background, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center' },
  pickerCloseText: { fontSize: 14, color: Colors.textSecondary },
  stepRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.lg },
  stepDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.border },
  stepDotActive: { backgroundColor: Colors.primary },
  stepLine: { flex: 1, height: 2, backgroundColor: Colors.border, marginHorizontal: 4 },

  // Date Grid
  dateGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  dateCell: { width: '13%', alignItems: 'center', paddingVertical: Spacing.sm, borderRadius: Radius.md, backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border },
  dateCellActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  dateCellWeekday: { fontSize: 8, color: Colors.textMuted, fontWeight: FontWeight.medium },
  dateCellNum: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  dateCellMonth: { fontSize: 8, color: Colors.textMuted },
  dateCellTextActive: { color: Colors.white },

  // Time Picker
  selectedDateLabel: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary, marginBottom: Spacing.sm, textAlign: 'center' },
  timePickerContainer: { height: 220, justifyContent: 'center', marginBottom: Spacing.md },
  confirmTimeBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, backgroundColor: Colors.primary, paddingVertical: Spacing.md, borderRadius: Radius.full, marginBottom: Spacing.sm },
  confirmTimeBtnText: { color: Colors.white, fontSize: FontSize.md, fontWeight: FontWeight.semibold },
  backToDateBtn: { alignItems: 'center', paddingVertical: Spacing.sm },
  backToDateText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.medium },
});