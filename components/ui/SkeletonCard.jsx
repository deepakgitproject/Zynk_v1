import { View, StyleSheet, Animated } from 'react-native';
import { useEffect, useRef } from 'react';
import { Colors, Radius, Shadow } from '../../constants/theme';

/**
 * Skeleton placeholder for service cards on home screen.
 * Shows a shimmering gray card-shape while real data loads.
 * Prevents layout shift and makes loading feel faster.
 */
export default function SkeletonCard() {
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Loop shimmer animation — fades between 0.3 and 1.0 opacity
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const opacity = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 1],
  });

  return (
    <View style={styles.card}>
      {/* Image placeholder */}
      <Animated.View style={[styles.image, { opacity }]} />

      {/* Content area */}
      <View style={styles.content}>
        {/* Title line */}
        <Animated.View style={[styles.titleLine, { opacity }]} />
        {/* Subtitle line (shorter) */}
        <Animated.View style={[styles.subtitleLine, { opacity }]} />
        {/* Price line */}
        <Animated.View style={[styles.priceLine, { opacity }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '47%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    ...Shadow.sm,
  },
  image: {
    width: '100%',
    height: 120,
    backgroundColor: '#E5E7EB',
  },
  content: {
    padding: 12,
    gap: 8,
  },
  titleLine: {
    width: '80%',
    height: 14,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
  },
  subtitleLine: {
    width: '60%',
    height: 10,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
  },
  priceLine: {
    width: '40%',
    height: 16,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    marginTop: 4,
  },
});