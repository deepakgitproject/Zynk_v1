import CustomPopup from '../../components/ui/CustomPopup';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, TextInput, Modal, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../constants/theme';
import useAuthStore from '../../store/authStore';
import { ArrowLeftIcon, PenIcon, LocationDotIcon, GiftIcon, ShieldIcon, FileIcon, HeadsetIcon, CameraIcon, CircleCheckIcon, RocketIcon, ChevronRightIcon, StarIcon, LockIcon, MaleIcon, FemaleIcon, PeopleIcon, EyeSlashIcon, ClockIcon } from '../../constants/Icons';
import useAddressStore from '../../store/addressStore';
import AddressPicker from '../../components/ui/AddressPicker';
import { pickAndUploadAvatar, takeAndUploadAvatar } from '../../services/uploadService';
import { supabase } from '../../services/supabase';
// Format phone: 918500085000 → +91 8500085000
const formatPhone = (phone) => {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('91') && cleaned.length === 12) {
    return `+91 ${cleaned.slice(2)}`;
  }
  return phone;
};
const GENDER_OPTIONS = [
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
  { label: 'Other', value: 'other' },
  { label: 'Prefer not to say', value: 'not_specified' },
];

const GENDER_ICONS = {
  male: (color) => <MaleIcon size={18} color={color} />,
  female: (color) => <FemaleIcon size={18} color={color} />,
  other: (color) => <PeopleIcon size={18} color={color} />,
  not_specified: (color) => <EyeSlashIcon size={18} color={color} />,
};

export default function ProfileScreen() {
  const router = useRouter();
  const [showPicker, setShowPicker] = useState(false);
  const [popup, setPopup] = useState({ visible: false, type: '', title: '', message: '' });

const showPopup = (type, title, message) => {
  setPopup({ visible: true, type, title, message });
};

const closePopup = () => {
  setPopup({ visible: false, type: '', title: '', message: '' });
};
  const [uploading, setUploading] = useState(false);
  const [bookingCount, setBookingCount] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);

  // Profile fields
  const [profile, setProfile] = useState({ name: '', age: '', gender: '', email: '' });
  const [editProfile, setEditProfile] = useState({ name: '', age: '', gender: '', email: '' });
  const [showEditModal, setShowEditModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const avatarUrl = useAuthStore(state => state.avatarUrl);
  const setAvatarUrl = useAuthStore(state => state.setAvatarUrl);
  const user = useAuthStore(state => state.user);
  const signOut = useAuthStore(state => state.signOut);
  const addresses = useAddressStore(state => state.addresses);
  const selectedAddress = useAddressStore(state => state.selectedAddress);
  const loadAddresses = useAddressStore(state => state.loadAddresses);
  const addAddress = useAddressStore(state => state.addAddress);
  const removeAddress = useAddressStore(state => state.removeAddress);
  const makeDefault = useAddressStore(state => state.makeDefault);
  const setSelectedAddress = useAddressStore(state => state.setSelectedAddress);

  useFocusEffect(
    useCallback(() => {
      if (user) {
        loadAddresses(user.id);
        loadStats();
        loadProfile();
      }
    }, [user])
  );

  const loadProfile = async () => {
    const { data } = await supabase
      .from('users')
      .select('name, age, gender, email')
      .eq('id', user.id)
      .single();

    if (data) {
      const p = {
        name: data.name || '',
        age: data.age ? String(data.age) : '',
        gender: data.gender || '',
        email: data.email || '',
      };
      setProfile(p);
    }
  };

  const loadStats = async () => {
    const { count: bCount } = await supabase
      .from('bookings')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);

    const { count: rCount } = await supabase
      .from('reviews')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);

    setBookingCount(bCount || 0);
    setReviewCount(rCount || 0);
  };

  const handleEditOpen = () => {
    setEditProfile({ ...profile });
    setShowEditModal(true);
  };

  const handleSaveProfile = async () => {
    if (!editProfile.name.trim()) {
      showPopup('warning', 'Name Required', 'Please enter your name.');
      return;
    }
    if (editProfile.age && (isNaN(Number(editProfile.age)) || Number(editProfile.age) < 18 || Number(editProfile.age) > 120)) {
      showPopup('warning', 'Invalid Age', 'You must be between 18 and 120 years old.');
      return;
    }
    if (editProfile.email && !editProfile.email.includes('@')) {
      showPopup('warning', 'Invalid Email', 'Please enter a valid email address.');
      return;
    }

    setSaving(true);
    const updateData = {
      name: editProfile.name.trim(),
      gender: editProfile.gender || null,
      age: editProfile.age ? Number(editProfile.age) : null,
      email: editProfile.email.trim().toLowerCase() || null,
    };

    const { error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', user.id);

    setSaving(false);

    if (error) {
      showPopup('error', 'Error', 'Failed to save. Please try again.');
      return;
    }

    setProfile({ ...editProfile });
    setShowEditModal(false);
    showPopup('success', 'Profile Updated', 'Your changes have been saved successfully.');
  };

  const getGenderLabel = (value) => {
    const option = GENDER_OPTIONS.find(o => o.value === value);
    return option ? `${option.icon} ${option.label}` : 'Not set';
  };

  const handleAvatarPress = () => {
    Alert.alert('Profile Picture', 'Choose an option', [
      { text: 'Take Photo', onPress: handleCamera },
      { text: 'Choose from Gallery', onPress: handleGallery },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleCamera = async () => {
    setUploading(true);
    const result = await takeAndUploadAvatar(user.id);
    if (result.success) {
      setAvatarUrl(result.url);
    } else if (result.error !== 'Cancelled') {
      showPopup('error', 'Error', result.error);
    }
    setUploading(false);
  };

  const handleGallery = async () => {
    setUploading(true);
    const result = await pickAndUploadAvatar(user.id);
    if (result.success) {
      setAvatarUrl(result.url);
    } else if (result.error !== 'Cancelled') {
      Alert.alert('Error', result.error);
    }
    setUploading(false);
  };

  const handleSignOut = () => {
    setPopup({
      visible: true,
      type: 'error',
      title: 'Sign Out',
      message: 'Are you sure you want to sign out of your account?',
    });
  };

  const confirmSignOut = async () => {
    closePopup();
    await signOut();
    router.replace('/(auth)/welcome');
  };

  return (
    <SafeAreaView style={styles.container}>

      {/* Header
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeftIcon size={18} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Profile</Text>
        <View style={{ width: 38 }} />
      </View> */}

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Profile Hero */}
        {/* Profile Hero */}
        <View style={styles.profileHero}>
          <TouchableOpacity style={styles.avatarWrapper} onPress={handleAvatarPress} disabled={uploading}>
            {avatarUrl ? (
              <Image source={{ uri: avatarUrl }} style={styles.avatarImage} contentFit="cover" transition={200} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarInitial}>
                  {profile.name ? profile.name.charAt(0).toUpperCase() : 'Z'}
                </Text>
              </View>
            )}
            <View style={styles.cameraBadge}>
              {uploading ? (
                <ActivityIndicator size="small" color={Colors.primary} />
              ) : (
                <CameraIcon size={15} color={Colors.textSecondary} />
              )}
            </View>
          </TouchableOpacity>
          <Text style={styles.profileName}>{profile.name || 'Zynkly User'}</Text>
          <Text style={styles.profilePhone}>{user?.email || ''}</Text>
          <View style={styles.memberBadge}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <StarIcon size={13} color="#FFFFFF" />
              <Text style={styles.memberText}>Zynkly Member</Text>
            </View>
          </View>
        </View>

        {/* Stats Row */}
        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{bookingCount}</Text>
            <Text style={styles.statLabel}>Bookings</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{addresses.length}</Text>
            <Text style={styles.statLabel}>Addresses</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{reviewCount}</Text>
            <Text style={styles.statLabel}>Reviews</Text>
          </View>
        </View>
            {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsCard}>

            {/* Edit Profile */}
            <TouchableOpacity style={styles.actionRow} onPress={handleEditOpen}>
              <View style={[styles.actionIconBox, { backgroundColor: Colors.primaryLight }]}>
                <PenIcon size={20} color={Colors.primary} />
              </View>
              <View style={styles.actionTextBox}>
                <Text style={styles.actionTitle}>Edit Profile</Text>
                <Text style={styles.actionSub}>Name, gender, email & more</Text>
              </View>
              <ChevronRightIcon size={16} color={Colors.textMuted} />
            </TouchableOpacity>

            <View style={styles.actionDivider} />

            {/* Address Book */}
            <TouchableOpacity style={styles.actionRow} onPress={() => setShowPicker(true)}>
              <View style={[styles.actionIconBox, { backgroundColor: '#E3F2FD' }]}>
                <LocationDotIcon size={20} color="#1E88E5" />
              </View>
              <View style={styles.actionTextBox}>
                <Text style={styles.actionTitle}>Address Book</Text>
                <Text style={styles.actionSub}>Manage your saved addresses</Text>
              </View>
              <Text style={styles.settingsArrow}>›</Text>
            </TouchableOpacity>

            <View style={styles.actionDivider} />

            {/* Booking History */}
            <TouchableOpacity style={styles.actionRow} onPress={() => router.push('/(customer)/booking-history')}>
              <View style={[styles.actionIconBox, { backgroundColor: '#FFF3E0' }]}>
                <ClockIcon size={20} color="#F57C00" />
              </View>
              <View style={styles.actionTextBox}>
                <Text style={styles.actionTitle}>Booking History</Text>
                <Text style={styles.actionSub}>View your past bookings</Text>
              </View>
              <ChevronRightIcon size={16} color={Colors.textMuted} />
            </TouchableOpacity>

            <View style={styles.actionDivider} />

            {/* Refer & Earn */}
            <TouchableOpacity style={styles.actionRow} onPress={() => showPopup('coming', 'Coming Soon', 'Refer & Earn is on the way! Stay tuned for exciting rewards.')}>
              <View style={[styles.actionIconBox, { backgroundColor: '#FFF3E0' }]}>
                <GiftIcon size={20} color="#F57C00" />
              </View>
              <View style={styles.actionTextBox}>
                <Text style={styles.actionTitle}>Refer & Earn</Text>
                <Text style={styles.actionSub}>Invite friends, get rewards</Text>
              </View>
              <Text style={styles.settingsArrow}>›</Text>
            </TouchableOpacity>

          </View>
        </View>
        {/* Personal Info */}
        {/* <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>👤 Personal Info</Text>
            <TouchableOpacity style={styles.editButton} onPress={handleEditOpen}>
              <Text style={styles.editButtonText}>✏️ Edit</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Name</Text>
              <Text style={styles.infoValue}>{profile.name || 'Not set'}</Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Phone</Text>
              <View style={styles.phoneRow}>
                <Text style={styles.infoValue}>{formatPhone(user?.phone) || 'Not set'}</Text>
                <View style={styles.verifiedBadge}>
                  <Text style={styles.verifiedText}>✓ Verified</Text>
                </View>
              </View>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Gender</Text>
              <Text style={styles.infoValue}>{getGenderLabel(profile.gender)}</Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Age</Text>
              <Text style={styles.infoValue}>{profile.age || 'Not set'}</Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue}>{profile.email || 'Not set'}</Text>
            </View>
          </View>
        </View> */}

        {/* Saved Addresses
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>📍 Saved Addresses</Text>
            <TouchableOpacity style={styles.addButton} onPress={() => setShowPicker(true)}>
              <Text style={styles.addButtonText}>+ Add New</Text>
            </TouchableOpacity>
          </View>

          {addresses.length === 0 ? (
            <TouchableOpacity style={styles.emptyAddresses} onPress={() => setShowPicker(true)}>
              <Text style={styles.emptyIcon}>🏠</Text>
              <Text style={styles.emptyText}>Add your home or work address</Text>
              <Text style={styles.emptySubText}>Tap to add your first address</Text>
            </TouchableOpacity>
          ) : (
            addresses.map((addr) => (
              <View key={addr.id} style={styles.addressCard}>
                <View style={styles.addressIconBox}>
                  <Text style={styles.addressTypeIcon}>
                    {addr.label?.toLowerCase().includes('work') ? '💼' :
                     addr.label?.toLowerCase().includes('son') || addr.label?.toLowerCase().includes('daughter') ? '👨‍👩‍👧' : '🏠'}
                  </Text>
                </View>
                <View style={styles.addressInfo}>
                  <View style={styles.addressLabelRow}>
                    <Text style={styles.addressLabel}>{addr.label || 'Address'}</Text>
                    {addr.is_default && (
                      <View style={styles.defaultBadge}>
                        <Text style={styles.defaultText}>DEFAULT</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.addressText} numberOfLines={2}>{addr.full_address}</Text>
                </View>
                <View style={styles.addressActions}>
                  {!addr.is_default && (
                    <TouchableOpacity style={styles.setDefaultBtn} onPress={() => makeDefault(user.id, addr.id)}>
                      <Text style={styles.setDefaultText}>Set Default</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity onPress={() => removeAddress(user.id, addr.id)}>
                    <Text style={styles.deleteIcon}>🗑</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View> */}

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <View style={styles.settingsCard}>
            {/* <TouchableOpacity style={styles.settingsRow} onPress={() => Alert.alert('Coming Soon', 'Notification settings will be available soon!')}> */}
              {/* <View style={styles.settingsLeft}>
                <View style={[styles.settingsIconBox, { backgroundColor: '#FFF3E0' }]}>
                  <Text style={styles.settingsIcon}>🔔</Text>
                </View>
                <Text style={styles.settingsText}>Notifications</Text>
              </View>
              <Text style={styles.settingsArrow}>›</Text>
            </TouchableOpacity>
            <View style={styles.divider} /> */}
            <TouchableOpacity style={styles.settingsRow} onPress={() => router.push('/(customer)/privacy-policy')}>
              <View style={styles.settingsLeft}>
                <View style={[styles.settingsIconBox, { backgroundColor: '#E8F5E9' }]}>
                  <ShieldIcon size={18} color="#43A047" />
                </View>
                <Text style={styles.settingsText}>Privacy Policy</Text>
              </View>
              <Text style={styles.settingsArrow}>›</Text>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.settingsRow} onPress={() => router.push('/(customer)/terms-conditions')}>
              <View style={styles.settingsLeft}>
                <View style={[styles.settingsIconBox, { backgroundColor: '#E3F2FD' }]}>
                  <FileIcon size={18} color="#1E88E5" />
                </View>
                <Text style={styles.settingsText}>Terms of Service</Text>
              </View>
              <Text style={styles.settingsArrow}>›</Text>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.settingsRow} onPress={() => router.push('/(customer)/help-support')}>
              <View style={styles.settingsLeft}>
                <View style={[styles.settingsIconBox, { backgroundColor: '#FCE4EC' }]}>
                  <HeadsetIcon size={18} color="#E91E63" />
                </View>
                <Text style={styles.settingsText}>Help & Support</Text>
              </View>
              <Text style={styles.settingsArrow}>›</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Sign Out */}
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Zynkly v1.0.0</Text>

        <View style={{ height: Spacing.xxl }} />

      </ScrollView>

      <AddressPicker
        visible={showPicker}
        onClose={() => setShowPicker(false)}
        addresses={addresses}
        onSelect={setSelectedAddress}
        onAdd={(addr) => addAddress(user.id, addr)}
        onDelete={(id) => removeAddress(user.id, id)}
        onMakeDefault={(id) => makeDefault(user.id, id)}
      />

      {/* Edit Profile Modal */}
      <Modal visible={showEditModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>

            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setShowEditModal(false)}>
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>

              {/* Name */}
              <Text style={styles.modalLabel}>Full Name</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter your name"
                placeholderTextColor={Colors.textMuted}
                value={editProfile.name}
                onChangeText={(text) => setEditProfile(prev => ({ ...prev, name: text }))}
                autoCapitalize="words"
              />

              {/* Gender */}
              <Text style={styles.modalLabel}>Gender</Text>
              <View style={styles.genderGrid}>
                {GENDER_OPTIONS.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.genderOption,
                      editProfile.gender === option.value && styles.genderOptionActive,
                    ]}
                    onPress={() => setEditProfile(prev => ({ ...prev, gender: option.value }))}
                  >
                    {GENDER_ICONS[option.value](editProfile.gender === option.value ? Colors.primary : Colors.textSecondary)}
                    <Text style={[
                      styles.genderText,
                      editProfile.gender === option.value && styles.genderTextActive,
                    ]}>{option.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Age */}
              <Text style={styles.modalLabel}>Age</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter your age"
                placeholderTextColor={Colors.textMuted}
                value={editProfile.age}
                onChangeText={(text) => setEditProfile(prev => ({ ...prev, age: text }))}
                keyboardType="number-pad"
                maxLength={3}
              />

              {/* Email */}
              <Text style={styles.modalLabel}>Email</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="your@email.com"
                placeholderTextColor={Colors.textMuted}
                value={editProfile.email}
                onChangeText={(text) => setEditProfile(prev => ({ ...prev, email: text }))}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              {/* Phone (non-editable) */}
              <Text style={styles.modalLabel}>Phone Number</Text>
              <View style={styles.phoneDisabled}>
                <Text style={styles.phoneDisabledText}>{user?.phone || ''}</Text>
                <LockIcon size={16} color={Colors.textMuted} />
              </View>
              <Text style={styles.phoneHint}>Phone number cannot be changed</Text>

              {/* Save Button */}
              <TouchableOpacity
                style={[styles.saveButton, saving && styles.saveButtonDisabled]}
                onPress={handleSaveProfile}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color={Colors.white} />
                ) : (
                  <Text style={styles.saveButtonText}>Save Changes</Text>
                )}
              </TouchableOpacity>

            </ScrollView>

          </View>
        </View>
      </Modal>
      {/* Custom Popup */}
      {/* Custom Popup */}
      <CustomPopup
        visible={popup.visible}
        type={popup.type}
        title={popup.title}
        message={popup.message}
        onClose={closePopup}
        onConfirm={popup.title === 'Sign Out' ? confirmSignOut : undefined}
        buttonText={popup.title === 'Sign Out' ? 'Sign Out' : undefined}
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
  // Quick Actions
  actionsCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    ...Shadow.sm,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  profileName: {
    fontSize: 22,
    fontWeight: FontWeight.bold,
    color: '#FFFFFF',
    marginTop: Spacing.sm,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.md,
  },
  actionIconBox: {
    width: 44, height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIcon: {
    fontSize: 20,
  },
  actionTextBox: {
    flex: 1,
  },
  actionTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  actionSub: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    marginTop: 1,
  },
  actionDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 70,
  },
  backButton: {
    width: 38, height: 38,
    backgroundColor: Colors.background,
    borderRadius: Radius.full,
    alignItems: 'center', justifyContent: 'center',
  },
  backIcon: { fontSize: 20, color: Colors.textPrimary },
  headerTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  profileHero: {
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingTop: Spacing.xxl,
    paddingBottom: 40,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: Spacing.md,
  },
  avatarImage: {
    width: 100, height: 100,
    borderRadius: 50,
    borderWidth: 3.5,
    borderColor: '#FFFFFF',
  },
  avatarPlaceholder: {
    width: 100, height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 3.5,
    borderColor: '#FFFFFF',
  },
  avatarInitial: {
    fontSize: 38,
    color: '#FFFFFF',
    fontWeight: FontWeight.bold,
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 32, height: 32,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  profilePhone: {
    fontSize: FontSize.lg,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: Spacing.sm,
  },
  memberBadge: {
    marginTop: Spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  memberText: {
    fontSize: FontSize.sm,
    color: '#FFFFFF',
    fontWeight: FontWeight.semibold,
    letterSpacing: 0.5,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.md,
    marginTop: -24,
    borderRadius: Radius.xl,
    paddingVertical: Spacing.lg,
    ...Shadow.sm,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: Colors.border,
  },
  section: {
    marginHorizontal: Spacing.md,
    marginTop: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  cameraBadgeIcon: { fontSize: 15 },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },

  // Personal Info
  editButton: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
  },
  editButtonText: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    ...Shadow.sm,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  infoLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    width: 70,
  },
  infoValue: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
    flex: 1,
    textAlign: 'right',
  },
  phoneRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
  },
  verifiedBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  verifiedText: {
    fontSize: FontSize.xs,
    color: Colors.success,
    fontWeight: FontWeight.bold,
  },
  infoDivider: {
    height: 1,
    backgroundColor: Colors.divider,
  },

  // Addresses
  addButton: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
  },
  addButtonText: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
  emptyAddresses: {
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.xs,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  emptyIcon: { fontSize: 32 },
  emptyText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  emptySubText: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
    ...Shadow.sm,
  },
  addressIconBox: {
    width: 44, height: 44,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.md,
    alignItems: 'center', justifyContent: 'center',
  },
  addressTypeIcon: { fontSize: 22 },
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
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  defaultText: {
    fontSize: FontSize.xs,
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
  setDefaultText: {
    fontSize: FontSize.xs,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
  deleteIcon: { fontSize: 18 },

  // Settings
  settingsCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    ...Shadow.sm,
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
  },
  settingsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  settingsIconBox: {
    width: 36, height: 36,
    borderRadius: Radius.md,
    alignItems: 'center', justifyContent: 'center',
  },
  settingsIcon: { fontSize: 18 },
  settingsText: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
  },
  settingsArrow: {
    fontSize: FontSize.xl,
    color: Colors.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
  },
  signOutButton: {
    marginHorizontal: Spacing.md,
    marginTop: Spacing.lg,
    backgroundColor: '#FFF0F0',
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FFCDD2',
  },
  signOutText: {
    color: Colors.error,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
  version: {
    textAlign: 'center',
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginTop: Spacing.lg,
  },

  // Edit Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.lg,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  modalTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  modalCloseBtn: {
    width: 32, height: 32,
    backgroundColor: Colors.background,
    borderRadius: Radius.full,
    alignItems: 'center', justifyContent: 'center',
  },
  modalCloseText: { fontSize: 14, color: Colors.textSecondary },
  modalLabel: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
  },
  modalInput: {
    backgroundColor: Colors.background,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  genderGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  genderOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  genderOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  genderIcon: { fontSize: 18 },
  genderText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  genderTextActive: {
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
  phoneDisabled: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.divider,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  phoneDisabledText: {
    fontSize: FontSize.md,
    color: Colors.textMuted,
  },
  phoneLock: { fontSize: 16 },
  phoneHint: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
    marginLeft: Spacing.xs,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  saveButtonDisabled: {
    backgroundColor: Colors.textMuted,
  },
  saveButtonText: {
    color: Colors.white,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
  // Custom Popup
  popupOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  popupSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxl,
    alignItems: 'center',
  },
  popupIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  popupIconText: {
    fontSize: 28,
  },
  popupTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  popupMessage: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.md,
  },
  popupButton: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xxl,
    borderRadius: Radius.full,
    minWidth: '80%',
    alignItems: 'center',
  },
  popupButtonText: {
    color: '#FFFFFF',
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
});