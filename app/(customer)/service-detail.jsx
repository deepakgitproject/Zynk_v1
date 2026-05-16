import { ArrowLeftIcon, ClockIcon, CheckIcon, StarIcon } from '../../constants/Icons';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../constants/theme';
import useCartStore from '../../store/cartStore';
import { hapticMedium } from '../../utils/haptics';

export default function ServiceDetailScreen() {
  const router = useRouter();
  const { id, name, price, description, estimatedTime, includes, popular, imageUrl } = useLocalSearchParams();
  const [quantity, setQuantity] = useState(1);

  const addItem = useCartStore(state => state.addItem);

  // Parse includes array from JSON string — wrapped in try/catch so malformed data doesn't crash the screen
  let includesList = [];
  try {
    includesList = includes ? JSON.parse(includes) : [];
    // Extra safety: make sure it's actually an array
    if (!Array.isArray(includesList)) {
      includesList = [];
    }
  } catch (e) {
    console.error('Failed to parse service includes:', e.message);
    includesList = [];
  }

  const handleAddToCart = () => {
    hapticMedium(); // Premium tactile feedback when item added
    addItem({
      id,
      name,
      price: Number(price),
      quantity,
      image_url: imageUrl,
    });
    router.push('/(customer)/cart');
  };

  return (
    <SafeAreaView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeftIcon size={18} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Service Detail</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Service Image */}
        <Image
          source={imageUrl ? { uri: imageUrl } : require('../../assets/hero.jpg')}
          style={styles.serviceImage}
          contentFit="cover"
          transition={300}
        />

        <View style={styles.content}>

          {/* Title Row */}
          <View style={styles.titleRow}>
            <Text style={styles.serviceName}>{name}</Text>
            <View style={styles.ratingBadge}>
              {/* <Text style={styles.ratingIcon}>★</Text>
              <Text style={styles.ratingText}>4.8</Text> */}
            </View>
          </View>

          {/* Reviews Row */}
          <View style={styles.reviewsRow}>
            {/* <Text style={styles.reviewsText}>2.4k reviews</Text>
            <Text style={styles.dot}>•</Text> */}
            <Text style={styles.certifiedText}>Certified Professional</Text>
          </View>

          {/* Price */}
          <Text style={styles.price}>₹{price}</Text>

          {/* Description */}
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{description}</Text>

          {/* Estimated Time */}
          <View style={styles.timeContainer}>
            <ClockIcon size={28} color={Colors.primary} />
            <View>
              <Text style={styles.timeLabel}>ESTIMATED TIME</Text>
              <Text style={styles.timeValue}>{estimatedTime}</Text>
            </View>
          </View>

          {/* What's Included */}
          <Text style={styles.sectionTitle}>What's included</Text>
          <View style={styles.includesList}>
            {includesList.map((item, index) => (
              <View key={index} style={styles.includeItem}>
                <CheckIcon size={14} color={Colors.primary} />
                <Text style={styles.includeText}>{item}</Text>
              </View>
            ))}
          </View>

        </View>

      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.quantityContainer}>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => { if (quantity > 1) setQuantity(quantity - 1); }}
          >
            <Text style={styles.quantityButtonText}>−</Text>
          </TouchableOpacity>
          <Text style={styles.quantityText}>{quantity}</Text>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => setQuantity(quantity + 1)}
          >
            <Text style={styles.quantityButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.addToCartButton}
          onPress={handleAddToCart}
        >
          <Text style={styles.addToCartText}>
            Add to Cart ₹{Number(price) * quantity}
          </Text>
        </TouchableOpacity>
      </View>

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
    width: 38,
    height: 38,
    backgroundColor: Colors.background,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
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
  shareButton: {
    width: 38,
    height: 38,
    backgroundColor: Colors.background,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareIcon: {
    fontSize: 20,
    color: Colors.textPrimary,
  },
  serviceImage: {
    width: '100%',
    height: 250,
  },
  content: {
    padding: Spacing.lg,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  serviceName: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    flex: 1,
    marginRight: Spacing.sm,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
    gap: 4,
  },
  ratingIcon: {
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  ratingText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.primary,
  },
  reviewsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  reviewsText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  dot: {
    color: Colors.textMuted,
  },
  certifiedText: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
  price: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  description: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    lineHeight: 24,
    marginBottom: Spacing.lg,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.md,
    marginBottom: Spacing.lg,
    ...Shadow.sm,
  },
  timeIcon: {
    fontSize: 28,
  },
  timeLabel: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    letterSpacing: 1,
  },
  timeValue: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  includesList: {
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  includeItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  checkIcon: {
    fontSize: 16,
  },
  includeText: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    flex: 1,
    lineHeight: 22,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: Spacing.md,
    ...Shadow.lg,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  quantityButton: {
    width: 36,
    height: 36,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityButtonText: {
    fontSize: FontSize.xl,
    color: Colors.primary,
    fontWeight: FontWeight.bold,
  },
  quantityText: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    minWidth: 20,
    textAlign: 'center',
  },
  addToCartButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
  },
  addToCartText: {
    color: Colors.white,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
});