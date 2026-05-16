import CustomPopup from '../../components/ui/CustomPopup';
import { LocationDotIcon, BellIcon, SearchIcon, HouseIcon, RocketIcon } from '../../constants/Icons';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, RefreshControl, BackHandler, ToastAndroid, Platform } from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import * as Location from 'expo-location';
import AddressPicker from '../../components/ui/AddressPicker';
import SkeletonCard from '../../components/ui/SkeletonCard';
import useAddressStore from '../../store/addressStore';
import useAuthStore from '../../store/authStore';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../constants/theme';
import { fetchServices } from '../../services/servicesCatalog';
import { supabase } from '../../services/supabase';
const CATEGORIES = ['All', 'Room', 'Washroom', 'Kitchen', 'Utensil', 'Full Home'];

export default function HomeScreen() {
  const router = useRouter();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [locationText, setLocationText] = useState('Detecting location...');
  const [showPicker, setShowPicker] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [popup, setPopup] = useState({ visible: false, type: '', title: '', message: '' });
  const showPopup = (type, title, message) => setPopup({ visible: true, type, title, message });
  const closePopup = () => setPopup({ visible: false, type: '', title: '', message: '' });

  // Double-back to exit (Android)
  const lastBackPress = useRef(0);
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android') return;

      const onBackPress = () => {
        const now = Date.now();
        if (now - lastBackPress.current < 2000) {
          return false; // Allow default behavior (exit app)
        }
        lastBackPress.current = now;
        ToastAndroid.show('Press back again to exit', ToastAndroid.SHORT);
        return true; // Prevent default behavior
      };

      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => subscription.remove();
    }, [])
  );

  // Rotating placeholder — cycles every 2s: "Search clean room" → "Search utensils" → "Search washroom"
  const SEARCH_PLACEHOLDERS = ['clean room', 'utensils', 'washroom'];
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % SEARCH_PLACEHOLDERS.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadServices();
    if (user) await loadAddresses(user.id);
    setRefreshing(false);
  };
  const [isServiceable, setIsServiceable] = useState(false); // Default to false until pincode is verified
  const [serviceablePincodes, setServiceablePincodes] = useState([]);

  const user = useAuthStore(state => state.user);
  const addresses = useAddressStore(state => state.addresses);
  const selectedAddress = useAddressStore(state => state.selectedAddress);
  const loadAddresses = useAddressStore(state => state.loadAddresses);
  const addAddress = useAddressStore(state => state.addAddress);
  const removeAddress = useAddressStore(state => state.removeAddress);
  const makeDefault = useAddressStore(state => state.makeDefault);
  const setSelectedAddress = useAddressStore(state => state.setSelectedAddress);

  useEffect(() => {
    loadServices();
    getLocation();
    loadServiceablePincodes();
    if (user) loadAddresses(user.id);
  }, []);
useEffect(() => {
    if (selectedAddress?.full_address) {
      setLocationText(selectedAddress.full_address);
    }
    // Check pincode availability — only mark serviceable if pincode is confirmed in our list
    if (selectedAddress?.pincode && serviceablePincodes.length > 0) {
      setIsServiceable(serviceablePincodes.includes(selectedAddress.pincode));
    } else if (!selectedAddress) {
      // No address selected yet — don't show banner, let user browse
      setIsServiceable(true);
    } else {
      // Address exists but no pincode — can't verify, block to be safe
      setIsServiceable(false);
    }
  }, [selectedAddress?.full_address, selectedAddress?.pincode, serviceablePincodes]);

const loadServiceablePincodes = async () => {
    try {
      const { data } = await supabase
        .from('serviceable_pincodes')
        .select('pincode')
        .eq('is_active', true);
      if (data) {
        setServiceablePincodes(data.map(d => d.pincode));
      }
    } catch (e) {
  setLocationText('Location unavailable');
}
  };
const getLocation = async () => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setLocationText('Location not allowed');
      return;
    }
    const coords = await Location.getCurrentPositionAsync({});
    const places = await Location.reverseGeocodeAsync(coords.coords);
    if (places.length > 0) {
      const place = places[0];
      setLocationText(`${place.district || place.subregion || place.city}, ${place.region}`);
    }
  } catch (e) {
    setLocationText('Location unavailable');
  }
};
const filteredServices = useMemo(() => {
  return services.filter(s => {
    // Hybrid matching: "All" shows everything, otherwise match by name OR category
    const matchesCategory =
      activeCategory === 'All' ||
      s.name.toLowerCase().includes(activeCategory.toLowerCase()) ||
      s.category === activeCategory;
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });
}, [services, activeCategory, searchQuery]);
  const loadServices = async () => {
    setLoading(true);
    const result = await fetchServices();
    if (result.success) {
      setServices(result.data);
    } else {
      setError(result.error);
    }
    setLoading(false);
  };
  const handleNotifyMe = async () => {
    // Must have an address with pincode to join waitlist
    if (!selectedAddress?.pincode) {
      showPopup('warning', 'Address Needed', 'Please select an address first so we know where to notify you.');
      return;
    }

    if (!user?.id) {
      showPopup('warning', 'Login Required', 'Please login to join the waitlist.');
      return;
    }

    try {
      const { error } = await supabase
        .from('waitlist')
        .insert({
          user_id: user.id,
          email: user.email || null,
          phone: user.phone || null,
          pincode: selectedAddress.pincode,
          full_address: selectedAddress.full_address || null,
        });

      if (error) {
        // Check if it's a duplicate (user already on waitlist for this pincode)
        if (error.code === '23505') {
          showPopup('info', 'Already on Waitlist', 'You\'re already on the waitlist for this area. We\'ll notify you as soon as we launch!');
        } else {
          console.error('Waitlist insert error:', error.message);
          showPopup('error', 'Something went wrong', 'Could not add you to the waitlist. Please try again.');
        }
        return;
      }

      showPopup('success', 'You\'re on the list!', `We'll notify you as soon as Zynkly launches in ${selectedAddress.pincode}.`);
    } catch (e) {
      console.error('Waitlist unexpected error:', e.message);
      showPopup('error', 'Something went wrong', 'Could not add you to the waitlist. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} tintColor={Colors.primary} />
        }
      >

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.locationButton} onPress={() => setShowPicker(true)}>
            <LocationDotIcon size={18} color={Colors.primary} />
            <View style={styles.locationInfo}>
              <Text style={styles.locationLabel}>Your Location</Text>
              <Text style={styles.locationText} numberOfLines={1}>
                {locationText}
              </Text>
            </View>
            <Text style={styles.locationArrow}>▾</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => router.push('/(customer)/notifications')}
          >
            <BellIcon size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>
{/* Not Serviceable Banner */}
        {!isServiceable && (
          <View style={styles.notServiceableBanner}>
            <View style={styles.notServiceableIcon}>
              <LocationDotIcon size={28} color={Colors.primary} />
            </View>
            <Text style={styles.notServiceableTitle}>We're not in your area yet</Text>
            <Text style={styles.notServiceableSub}>
              Zynkly is coming soon to {selectedAddress?.pincode || 'your area'}. We're growing one block at a time!
            </Text>
            <TouchableOpacity
              style={styles.notifyMeBtn}
              onPress={handleNotifyMe}
            >
              <BellIcon size={16} color="#FFFFFF" />
              <Text style={styles.notifyMeText}>Notify me when available</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowPicker(true)}>
              <Text style={styles.changeLocationText}>Change Location</Text>
            </TouchableOpacity>
          </View>
        )}
        {/* Hero Banner */}
        {/* Hero Banner */}
        <View style={styles.heroBanner}>
          <View style={styles.heroContent}>
            <View style={styles.heroTextSide}>
              <Text style={styles.heroTitle}>Book House Help{'\n'}Right now.</Text>
              <Text style={styles.heroSubtitle}>Professional services at your doorstep</Text>
            </View>
            <View style={styles.heroIconSide}>
              <HouseIcon size={48} color="rgba(255,255,255,0.25)" />
            </View>
          </View>
          {/* <View style={styles.heroStats}>
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatNumber}>12+</Text>
              <Text style={styles.heroStatLabel}>services</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatNumber}>4.8★</Text>
              <Text style={styles.heroStatLabel}>avg rating</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatNumber}>500+</Text>
              <Text style={styles.heroStatLabel}>jobs done</Text>
            </View>
          </View> */}
        </View>

        {/* Services Section */}
<View style={styles.servicesSection}>

  {/* Search Bar */}
  <View style={styles.searchContainer}>
    <SearchIcon size={18} color={Colors.textMuted} />
    <TextInput
      style={styles.searchInput}
      placeholder={`Search "${SEARCH_PLACEHOLDERS[placeholderIndex]}"`}
      placeholderTextColor={Colors.textMuted}
      value={searchQuery}
      onChangeText={setSearchQuery}
    />
    {searchQuery.length > 0 && (
      <TouchableOpacity onPress={() => setSearchQuery('')}>
        <Text style={styles.clearIcon}>✕</Text>
      </TouchableOpacity>
    )}
  </View>

  {/* Category Filters */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContent}
            style={styles.categoriesContainer}
          >
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.categoryTab, activeCategory === cat && styles.categoryTabActive]}
                onPress={() => setActiveCategory(cat)}
              >
                <Text style={[styles.categoryText, activeCategory === cat && styles.categoryTextActive]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.sectionTitle}>Our Services</Text>

          {/* Loading State — show skeleton cards that match real service grid */}
          {loading && (
            <View style={styles.servicesGrid}>
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <SkeletonCard key={`skeleton-${i}`} />
              ))}
            </View>
          )}

          {/* Error State */}
          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorIcon}>⚠️</Text>
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity
                style={styles.retryButton}
                onPress={loadServices}
              >
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Services Grid */}
          {!loading && !error && (
            <View style={styles.servicesGrid}>
              {filteredServices.map((service) => (
                <TouchableOpacity
                  key={service.id}
                  style={styles.serviceCard}
                  onPress={() => router.push({
                    pathname: '/(customer)/service-detail',
                    params: {
                      id: service.id,
                      name: service.name,
                      price: service.price,
                      popular: service.popular,
                      description: service.description,
                      estimatedTime: service.estimated_time,
                      includes: JSON.stringify(service.includes),
                      imageUrl: service.image_url,
                    }
                  })}
                >
                  <View style={styles.serviceImageContainer}>
                    <Image
                      source={service.image_url ? { uri: service.image_url } : require('../../assets/hero.jpg')}
                      style={styles.serviceImage}
                      contentFit="cover"
                      transition={300}
                    />
                    {service.popular && (
                      <View style={styles.popularBadge}>
                        <Text style={styles.popularText}>POPULAR</Text>
                      </View>
                    )}
                    {service.estimated_time && (
                      <View style={styles.timeBadgeCorner}>
                        <Text style={styles.timeBadgeCornerText}>{service.estimated_time}</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.serviceCardContent}>
                    <Text style={styles.servicePrice}>₹{service.price}</Text>
                    <Text style={styles.serviceName}>{service.name}</Text>
                  </View>
                </TouchableOpacity>
              ))}
              {/* Coming Soon card when services are odd */}
              {filteredServices.length % 2 !== 0 && (
                <View style={[styles.serviceCard, styles.comingSoonCard]}>
                  <View style={styles.comingSoonContent}>
                    <RocketIcon size={32} color={Colors.primary} />
                    <Text style={styles.comingSoonTitle}>More Coming Soon</Text>
                    <Text style={styles.comingSoonSub}>New services on the way!</Text>
                  </View>
                </View>
              )}
            </View>
          )}

        </View>

        {/* Watermark */}
        <View style={styles.watermark}>
          <Text style={styles.watermarkText}>ZYNKLY</Text>
          <Text style={styles.watermarkSub}>Made with care in India</Text>
        </View>

      </ScrollView>

    <AddressPicker
      visible={showPicker}
      onClose={() => setShowPicker(false)}
      addresses={addresses}
      onSelect={(addr) => {
        setSelectedAddress(addr);
        setLocationText(addr.full_address);
      }}
      onAdd={(addr) => addAddress(user.id, addr)}
      onDelete={(id) => removeAddress(user.id, id)}
      onMakeDefault={(id) => makeDefault(user.id, id)}
    />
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
  // Not Serviceable Banner
  notServiceableBanner: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.md,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  notServiceableIcon: {
    width: 64, height: 64,
    backgroundColor: Colors.primaryLight,
    borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  notServiceableTitle: {
    fontSize: 20,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  notServiceableSub: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.md,
  },
  notifyMeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.full,
    marginBottom: Spacing.md,
  },
  notifyMeText: {
    color: '#FFFFFF',
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  changeLocationText: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
  serviceCardContent: {
    padding: Spacing.sm,
  },
  timeBadgeCorner: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  timeBadgeCornerText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: FontWeight.semibold,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  locationButton: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 4,
  maxWidth: '70%',
  },
  locationInfo: {
    flex: 1,
  },
  locationLabel: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontWeight: FontWeight.medium,
  },
  locationText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  locationArrow: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  iconButton: {
    width: 38,
    height: 38,
    backgroundColor: Colors.surface,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  iconText: {
    fontSize: 18,
  },
  avatarButton: {
    width: 38,
    height: 38,
    backgroundColor: Colors.surface,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  avatarText: {
    fontSize: 18,
  },
  avatarImageSmall: {
    width: 38,
    height: 38,
    borderRadius: Radius.full,
  },
  heroBanner: {
    backgroundColor: Colors.primary,
    marginHorizontal: Spacing.md,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  heroTitle: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.extrabold,
    color: Colors.white,
    marginBottom: Spacing.xs,
    lineHeight: 32,
  },
  heroSubtitle: {
    fontSize: FontSize.sm,
    color: Colors.primaryLight,
    marginBottom: Spacing.lg,
  },
  viewServicesButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: Colors.white,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.full,
    alignSelf: 'flex-start',
  },
  viewServicesText: {
    color: Colors.white,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  servicesSection: {
    paddingHorizontal: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  seeAllText: {
    fontSize: FontSize.md,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  searchIcon: {
    fontSize: 18,
  },
  searchInput: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
  clearIcon: {
    fontSize: 14,
    color: Colors.textMuted,
    fontWeight: FontWeight.bold,
  },
  categoriesContainer: {
    marginBottom: Spacing.md,
  },
  categoriesContent: {
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  categoryTab: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryTabActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  categoryTextActive: {
    color: Colors.white,
    fontWeight: FontWeight.semibold,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.md,
  },
  loadingText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  errorContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.md,
  },
  errorIcon: {
    fontSize: 48,
  },
  errorText: {
    fontSize: FontSize.md,
    color: Colors.error,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.full,
  },
  retryText: {
    color: Colors.white,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  serviceCard: {
    width: '47%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    ...Shadow.sm,
  },
  serviceImageContainer: {
    position: 'relative',
  },
  serviceImage: {
    width: '100%',
    height: 120,
  },
  popularBadge: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
  popularText: {
    color: Colors.white,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
  },
  serviceName: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  servicePrice: {
    fontSize: FontSize.md,
    color: Colors.primary,
    fontWeight: FontWeight.bold,
  },
  heroContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroTextSide: {
    flex: 1,
  },
  heroIconSide: {
    width: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: Radius.lg,
    paddingVertical: Spacing.sm,
    marginTop: Spacing.md,
  },
  heroStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  heroStatNumber: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: '#FFFFFF',
  },
  heroStatLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  heroStatDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  watermark: {
    alignItems: 'center',
    paddingVertical: Spacing.xxs,
    paddingBottom: 0.1,
  },
  watermarkText: {
    fontSize: 28,
    fontWeight: FontWeight.extrabold,
    color: Colors.border,
    letterSpacing: 4,
    opacity: 2.5,
  },
  watermarkSub: {
    fontSize: FontSize.xs,
    color: Colors.border,
    marginTop: 2,
    opacity: 0,
  },
  comingSoonCard: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    backgroundColor: Colors.primaryLight,
  },
  comingSoonContent: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    gap: Spacing.sm,
  },
  comingSoonTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  comingSoonSub: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
});