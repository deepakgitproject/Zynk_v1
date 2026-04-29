import { View, Text, StyleSheet, FlatList, Dimensions } from 'react-native';
import { useState, useRef, useEffect, useCallback } from 'react';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../constants/theme';

const ITEM_HEIGHT = 52;
const VISIBLE_ITEMS = 5;
const PICKER_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;

// Format hours+minutes to 12h string
const format12h = (h, m) => {
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hour12}:${m.toString().padStart(2, '0')} ${period}`;
};

// Generate 30-min time slots between min and max
const generateSlots = (minDate, maxDate) => {
  const slots = [];
  let current = new Date(minDate);
  while (current <= maxDate) {
    slots.push({
      hour: current.getHours(),
      minute: current.getMinutes(),
      label: format12h(current.getHours(), current.getMinutes()),
    });
    current = new Date(current.getTime() + 30 * 60 * 1000);
  }
  return slots;
};

export default function TimeSpinner({ minTime, maxTime, value, onChange }) {
  const slots = generateSlots(minTime, maxTime);
  const flatListRef = useRef(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Find initial index matching the value prop
  useEffect(() => {
    if (!value || slots.length === 0) return;
    const idx = slots.findIndex(
      s => s.hour === value.getHours() && s.minute === value.getMinutes()
    );
    if (idx >= 0 && idx !== selectedIndex) {
      setSelectedIndex(idx);
      // Delay scroll to ensure FlatList is mounted
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({
          offset: idx * ITEM_HEIGHT,
          animated: false,
        });
      }, 100);
    }
  }, [value, slots.length]);

  const onMomentumScrollEnd = useCallback((event) => {
    const y = event.nativeEvent.contentOffset.y;
    const index = Math.round(y / ITEM_HEIGHT);
    const clamped = Math.max(0, Math.min(index, slots.length - 1));
    setSelectedIndex(clamped);

    if (slots[clamped]) {
      const newDate = new Date(value || minTime);
      newDate.setHours(slots[clamped].hour, slots[clamped].minute, 0, 0);
      onChange(newDate);
    }
  }, [slots, value, minTime, onChange]);

  const renderItem = useCallback(({ item, index }) => {
    const isSelected = index === selectedIndex;
    return (
      <View style={[styles.slotItem, isSelected && styles.slotItemSelected]}>
        <Text style={[styles.slotText, isSelected && styles.slotTextSelected]}>
          {item.label}
        </Text>
      </View>
    );
  }, [selectedIndex]);

  if (slots.length === 0) {
    return (
      <View style={styles.noSlots}>
        <Text style={styles.noSlotsText}>No time slots available</Text>
      </View>
    );
  }

  // Padding items so the first/last can be centered
  const paddingCount = Math.floor(VISIBLE_ITEMS / 2);

  return (
    <View style={styles.container}>
      {/* Selection highlight band */}
      <View style={styles.highlightBand} pointerEvents="none" />

      <FlatList
        ref={flatListRef}
        data={slots}
        keyExtractor={(item, index) => `${item.hour}-${item.minute}-${index}`}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        onMomentumScrollEnd={onMomentumScrollEnd}
        getItemLayout={(_, index) => ({
          length: ITEM_HEIGHT,
          offset: ITEM_HEIGHT * index,
          index,
        })}
        contentContainerStyle={{
          paddingVertical: ITEM_HEIGHT * paddingCount,
        }}
        style={{ height: PICKER_HEIGHT }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: PICKER_HEIGHT,
    position: 'relative',
    overflow: 'hidden',
  },
  highlightBand: {
    position: 'absolute',
    top: ITEM_HEIGHT * Math.floor(VISIBLE_ITEMS / 2),
    left: 0,
    right: 0,
    height: ITEM_HEIGHT,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.lg,
    zIndex: 0,
  },
  slotItem: {
    height: ITEM_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotItemSelected: {},
  slotText: {
    fontSize: FontSize.xl,
    color: Colors.textMuted,
    fontWeight: FontWeight.medium,
  },
  slotTextSelected: {
    fontSize: 22,
    color: Colors.primary,
    fontWeight: FontWeight.bold,
  },
  noSlots: {
    height: PICKER_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noSlotsText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
});
