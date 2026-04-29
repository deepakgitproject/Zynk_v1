import CustomPopup from './CustomPopup';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, FlatList, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform, Keyboard, Linking } from 'react-native';
import { useState, useRef } from 'react';
import * as Location from 'expo-location';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../constants/theme';
import { LocationDotIcon, PenIcon, HouseIcon, ArrowLeftIcon, ChevronRightIcon } from '../../constants/Icons';
const LABEL_OPTIONS = ['Home', 'Work', 'Other'];

export default function AddressPicker({ visible, onClose, addresses, onSelect, onAdd, onDelete, onMakeDefault }) {
  const [mode, setMode] = useState('list'); // 'list' | 'manual'
  const [detecting, setDetecting] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null); // null = adding new, string = editing existing
  const [popup, setPopup] = useState({ visible: false, type: '', title: '', message: '', onConfirm: null, buttonText: '', cancelButtonText: '' });
  const showPopup = (type, title, message) => setPopup({ visible: true, type, title, message, onConfirm: null, buttonText: '', cancelButtonText: '' });
  const showConfirmPopup = (type, title, message, onConfirm, buttonText, cancelButtonText) =>
    setPopup({ visible: true, type, title, message, onConfirm, buttonText, cancelButtonText });
  const closePopup = () => setPopup({ visible: false, type: '', title: '', message: '', onConfirm: null, buttonText: '', cancelButtonText: '' });
  

  // Form fields
  const [label, setLabel] = useState('Home');
  const [customLabel, setCustomLabel] = useState('');
  const [houseNo, setHouseNo] = useState('');
  const [street, setStreet] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [mobile, setMobile] = useState('');
  // Refs for input chaining — enables "Next" key on keyboard to jump between fields
  const streetRef = useRef(null);
  const areaRef = useRef(null);
  const cityRef = useRef(null);
  const pincodeRef = useRef(null);
  const mobileRef = useRef(null);

  const resetForm = () => {
    setEditingId(null);
    setLabel('Home');
    setCustomLabel('');
    setHouseNo('');
    setStreet('');
    setArea('');
    setCity('');
    setPincode('');
    setMobile('');
  };
  const handleEdit = (addr) => {
    // Parse the full_address back into fields (best effort)
    const parts = (addr.full_address || '').split(',').map(p => p.trim());

    setEditingId(addr.id);
    setLabel(addr.label === 'Home' || addr.label === 'Work' ? addr.label : 'Other');
    setCustomLabel(addr.label === 'Home' || addr.label === 'Work' ? '' : (addr.label || ''));
    setHouseNo(parts[0] || '');
    setStreet(parts[1] || '');
    setArea(parts[2] || '');
    setCity(parts[3] || '');
    setPincode(addr.pincode || parts[4] || '');
    setMobile(addr.mobile || '');
    setMode('manual');
  };

  const handleDetectGPS = async () => {
    setDetecting(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        showConfirmPopup(
          'warning',
          'Location Access Denied',
          'To auto-detect your address, please enable location permission in your phone settings.',
          () => {
            closePopup();
            Linking.openSettings();
          },
          'SETTINGS',
          'CLOSE'
        );
        setDetecting(false);
        return;
      }
      const coords = await Location.getCurrentPositionAsync({});
      const places = await Location.reverseGeocodeAsync(coords.coords);
      if (places.length > 0) {
        const place = places[0];

        // Auto-fill form fields from GPS
        setHouseNo(place.name || '');
        setStreet(place.street || '');
        setArea(place.district || place.subregion || '');
        setCity(place.city || place.region || '');
        setPincode(place.postalCode || '');

        // Switch to manual mode so user can review/edit
        setMode('manual');
      }
    } catch (e) {
      showPopup('error', 'Location Error', 'Could not detect your location. Please enter address manually.');
    }
    setDetecting(false);
  };

  const buildFullAddress = () => {
    const parts = [houseNo, street, area, city, pincode].filter(p => p.trim());
    return parts.join(', ');
  };

  const handleSave = async () => {
    // Guard against double-tap
    if (isSubmitting) return;

    // Validation
    if (!houseNo.trim() && !street.trim()) {
        showPopup('warning', 'Missing Info', 'Please enter at least house number or street.');
      return;
    }
    if (!city.trim()) {
      showPopup('warning', 'Missing Info', 'Please enter city.');
      return;
    }
    if (!pincode.trim() || pincode.trim().length !== 6) {
      showPopup('warning', 'Invalid Pincode', 'Please enter a valid 6-digit pincode.');
      return;
    }

    setIsSubmitting(true);

    const finalLabel = label === 'Other' ? (customLabel.trim() || 'Other') : label;
    const wasDefault = editingId ? addresses.find(a => a.id === editingId)?.is_default : false;
    const oldId = editingId;

    try {
      // Step 1: Add the new (or updated) address FIRST
      const addResult = await onAdd({
        label: finalLabel,
        full_address: buildFullAddress(),
        lat: null,
        lng: null,
        is_default: editingId ? wasDefault : addresses.length === 0,
        pincode: pincode.trim(),
        mobile: mobile.trim() || null,
      });

      // Step 2: Only delete old address if add succeeded
      if (oldId && addResult?.success) {
        await onDelete(oldId);
      } else if (oldId && !addResult?.success) {
        // Add failed — keep old address intact, show error
        showPopup('error', 'Update Failed', 'Could not save your changes. Your original address is safe.');
        return;
      }

      resetForm();
      setMode('list');
      onClose();
    } catch (e) {
      console.error('Address save error:', e.message);
      showPopup('error', 'Something went wrong', 'Could not save address. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    // Prevent rapid back button causing modal to shake
    if (isClosing) return;

    // Always dismiss keyboard FIRST to prevent layout fight during transition
    Keyboard.dismiss();

    if (mode === 'manual') {
      // Small delay to let keyboard fully close before switching mode
      setIsClosing(true);
      setTimeout(() => {
        setMode('list');
        setIsClosing(false);
      }, 150);
    } else {
      setIsClosing(true);
      resetForm();
      onClose();
      setTimeout(() => setIsClosing(false), 300);
    }
  };

  return (
    <>
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <View style={styles.sheet}>

            {/* Handle */}
            <View style={styles.handle} />

            {/* Header */}
            <View style={styles.header}>
              {mode === 'manual' && (
                <TouchableOpacity style={styles.backBtn} onPress={() => setMode('list')}>
                  <ArrowLeftIcon size={16} color={Colors.textPrimary} />
                </TouchableOpacity>
              )}
              <Text style={styles.title}>
                {mode === 'list' ? 'Select Address' : editingId ? 'Edit Address' : 'Add New Address'}
              </Text>
              <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>

            {mode === 'list' && (
              <ScrollView 
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ paddingBottom: 20 }}
              >

                {/* GPS Button */}
                <TouchableOpacity style={styles.gpsButton} onPress={handleDetectGPS} disabled={detecting}>
                  {detecting ? (
                    <ActivityIndicator color={Colors.primary} />
                  ) : (
                    <View style={styles.gpsIconBox}>
                      <LocationDotIcon size={20} color={Colors.primary} />
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.gpsTitle}>Use current location</Text>
                    <Text style={styles.gpsSub}>Auto-fill address via GPS</Text>
                  </View>
                  <ChevronRightIcon size={14} color={Colors.textMuted} />
                </TouchableOpacity>

                {/* Manual Button */}
                <TouchableOpacity style={styles.manualButton} onPress={() => setMode('manual')}>
                  <View style={styles.manualIconBox}>
                    <PenIcon size={18} color={Colors.textSecondary} />
                  </View>
                  <Text style={styles.manualText}>Enter address manually</Text>
                  <ChevronRightIcon size={14} color={Colors.textMuted} />
                </TouchableOpacity>

                {/* Saved Addresses */}
                {addresses.length > 0 && (
                  <>
                    <Text style={styles.savedTitle}>SAVED ADDRESSES</Text>
                    {addresses.map((item) => (
                      <TouchableOpacity
                        key={item.id}
                        style={styles.addressCard}
                        onPress={() => { onSelect(item); onClose(); }}
                      >
                        <View style={styles.addressIconBox}>
                          <HouseIcon size={18} color={Colors.primary} />
                        </View>
                        <View style={styles.addressInfo}>
                          <View style={styles.addressLabelRow}>
                            <Text style={styles.addressLabel}>{item.label || 'Address'}</Text>
                            {item.is_default && (
                              <View style={styles.defaultBadge}>
                                <Text style={styles.defaultText}>DEFAULT</Text>
                              </View>
                            )}
                          </View>
                          <Text style={styles.addressText} numberOfLines={2}>{item.full_address}</Text>
                        </View>
                        <View style={styles.addressActions}>
                          {!item.is_default && (
                            <TouchableOpacity style={styles.setDefaultBtn} onPress={() => onMakeDefault(item.id)}>
                              <Text style={styles.actionText}>Set Default</Text>
                            </TouchableOpacity>
                          )}
                          <View style={styles.addressBtnRow}>
                            <TouchableOpacity style={styles.editBtn} onPress={() => handleEdit(item)}>
                              <PenIcon size={12} color={Colors.primary} />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.deleteBtn} onPress={() => onDelete(item.id)}>
                              <Text style={styles.deleteText}>✕</Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </>
                )}

                <View style={{ height: Spacing.xl }} />
              </ScrollView>
            )}

            {mode === 'manual' && (
              <ScrollView 
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ paddingBottom: 120 }}
              >

                {/* Label Selection */}
                <Text style={styles.inputLabel}>SAVE AS</Text>
                <View style={styles.labelRow}>
                  {LABEL_OPTIONS.map((l) => (
                    <TouchableOpacity
                      key={l}
                      style={[styles.labelChip, label === l && styles.labelChipActive]}
                      onPress={() => setLabel(l)}
                    >
                      <Text style={[styles.labelChipText, label === l && styles.labelChipTextActive]}>{l}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {label === 'Other' && (
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. Parents' House, Gym"
                    placeholderTextColor={Colors.textMuted}
                    value={customLabel}
                    onChangeText={setCustomLabel}
                    autoCapitalize="words"
                  />
                )}

                {/* House / Flat */}
                <Text style={styles.inputLabel}>HOUSE / FLAT NO.</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. B-42, Flat 301"
                  placeholderTextColor={Colors.textMuted}
                  value={houseNo}
                  onChangeText={setHouseNo}
                  returnKeyType="next"
                  onSubmitEditing={() => streetRef.current?.focus()}
                  blurOnSubmit={false}
                />

                {/* Street */}
                <Text style={styles.inputLabel}>STREET / LOCALITY</Text>
                <TextInput
                  ref={streetRef}
                  style={styles.input}
                  placeholder="e.g. MG Road, Sector 12"
                  placeholderTextColor={Colors.textMuted}
                  value={street}
                  onChangeText={setStreet}
                  returnKeyType="next"
                  onSubmitEditing={() => areaRef.current?.focus()}
                  blurOnSubmit={false}
                />

                {/* Area */}
                <Text style={styles.inputLabel}>AREA / LANDMARK</Text>
                <TextInput
                  ref={areaRef}
                  style={styles.input}
                  placeholder="e.g. Near City Mall"
                  placeholderTextColor={Colors.textMuted}
                  value={area}
                  onChangeText={setArea}
                  returnKeyType="next"
                  onSubmitEditing={() => cityRef.current?.focus()}
                  blurOnSubmit={false}
                />

                {/* City & Pincode Row */}
                <View style={styles.rowFields}>
                  <View style={styles.halfField}>
                    <Text style={styles.inputLabel}>CITY</Text>
                    <TextInput
                      ref={cityRef}
                      style={styles.input}
                      placeholder="e.g. Ludhiana"
                      placeholderTextColor={Colors.textMuted}
                      value={city}
                      onChangeText={setCity}
                      autoCapitalize="words"
                      returnKeyType="next"
                      onSubmitEditing={() => pincodeRef.current?.focus()}
                      blurOnSubmit={false}
                    />
                  </View>
                  <View style={styles.halfField}>
                    <Text style={styles.inputLabel}>PINCODE *</Text>
                    <TextInput
                      ref={pincodeRef}
                      style={styles.input}
                      placeholder="e.g. 141001"
                      placeholderTextColor={Colors.textMuted}
                      value={pincode}
                      onChangeText={setPincode}
                      keyboardType="number-pad"
                      maxLength={6}
                      returnKeyType="next"
                      onSubmitEditing={() => mobileRef.current?.focus()}
                      blurOnSubmit={false}
                    />
                  </View>
                </View>

                {/* Mobile */}
                <Text style={styles.inputLabel}>MOBILE NUMBER (optional)</Text>
                <View style={styles.phoneInputRow}>
                  <View style={styles.phonePrefix}>
                    <Text style={styles.phonePrefixText}>+91</Text>
                  </View>
                  <TextInput
                    ref={mobileRef}
                    style={[styles.input, styles.phoneInput]}
                    placeholder="e.g. 9876543210"
                    placeholderTextColor={Colors.textMuted}
                    value={mobile}
                    onChangeText={setMobile}
                    keyboardType="number-pad"
                    maxLength={10}
                    returnKeyType="done"
                    onSubmitEditing={handleSave}
                  />
                </View>
                
                {/* Save Button */}
                <TouchableOpacity
                  style={[styles.saveButton, isSubmitting && styles.saveButtonDisabled]}
                  onPress={handleSave}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.saveButtonText}>{editingId ? 'Update Address' : 'Save Address'}</Text>
                  )}
                </TouchableOpacity>

                <View style={{ height: Spacing.xxl }} />
              </ScrollView>
            )}

          </View>
      </KeyboardAvoidingView>
    </Modal>
    <CustomPopup
      visible={popup.visible}
      type={popup.type}
      title={popup.title}
      message={popup.message}
      buttonText={popup.buttonText}
      cancelButtonText={popup.cancelButtonText}
      onConfirm={popup.onConfirm}
      onClose={closePopup}
    />
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  // keyboardView no longer needed — KeyboardAvoidingView uses overlay style now
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: Spacing.lg,
    maxHeight: '85%',
  },
  // Not Serviceable
  notServiceableBox: {
    backgroundColor: '#FFF3E0',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginTop: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFE0B2',
  },
  notServiceableTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: '#E65100',
    marginBottom: 4,
  },
  notServiceableText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing.sm,
  },
  notifyBtn: {
    backgroundColor: '#FF9800',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.full,
  },
  notifyBtnText: {
    color: '#FFFFFF',
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  inputError: {
    borderColor: '#FF9800',
    borderWidth: 1.5,
  },
  // Edit & Delete row
  addressBtnRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  editBtn: {
    width: 28, height: 28,
    backgroundColor: Colors.primaryLight,
    borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
  },
  deleteBtn: {
    width: 28, height: 28,
    backgroundColor: '#FFF0F0',
    borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
  },
  handle: {
    width: 40, height: 4,
    backgroundColor: Colors.border,
    borderRadius: Radius.full,
    alignSelf: 'center',
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  backBtn: {
    width: 32, height: 32,
    backgroundColor: Colors.background,
    borderRadius: Radius.full,
    alignItems: 'center', justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  title: {
    flex: 1,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  closeBtn: {
    width: 32, height: 32,
    backgroundColor: Colors.background,
    borderRadius: Radius.full,
    alignItems: 'center', justifyContent: 'center',
  },
  closeText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },

  // GPS Button
  gpsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  gpsIconBox: {
    width: 40, height: 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  gpsTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.primary,
  },
  gpsSub: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginTop: 1,
  },

  // Manual Button
  manualButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.lg,
  },
  manualIconBox: {
    width: 40, height: 40,
    backgroundColor: Colors.background,
    borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  manualText: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
  },

  // Saved Addresses
  savedTitle: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    letterSpacing: 1,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.sm,
  },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    gap: Spacing.md,
  },
  addressIconBox: {
    width: 40, height: 40,
    backgroundColor: Colors.primaryLight,
    borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  addressInfo: { flex: 1 },
  addressLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 2,
  },
  addressLabel: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  defaultBadge: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  defaultText: {
    fontSize: 10,
    color: Colors.primary,
    fontWeight: FontWeight.bold,
  },
  addressText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  addressActions: {
    alignItems: 'flex-end',
    gap: Spacing.sm,
  },
  setDefaultBtn: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  actionText: {
    fontSize: FontSize.xs,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
  deleteText: {
    fontSize: 14,
    color: Colors.textMuted,
  },

  // Manual Form
  inputLabel: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    letterSpacing: 0.8,
    fontWeight: FontWeight.semibold,
    marginBottom: 6,
    marginTop: Spacing.md,
  },
  input: {
    backgroundColor: Colors.background,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  // Label Chips
  labelRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: 4,
  },
  labelChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  labelChipActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  labelChipText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  labelChipTextActive: {
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },

  // Row Fields
  rowFields: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  halfField: {
    flex: 1,
  },

  // Phone Input
  phoneInputRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  phonePrefix: {
    backgroundColor: Colors.background,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'center',
  },
  phonePrefixText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    fontWeight: FontWeight.semibold,
  },
  phoneInput: {
    flex: 1,
  },

  // Save Button
  saveButton: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
});