import * as Haptics from 'expo-haptics';

/**
 * Haptic feedback helpers — gives the app a premium, responsive feel.
 * All functions safely no-op on devices that don't support haptics.
 */

// Light tap — for quantity +/− buttons, toggle switches
export const hapticLight = () => {
  try {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch (e) {
    // Silently ignore if haptics unavailable
  }
};

// Medium tap — for adding to cart, selecting options
export const hapticMedium = () => {
  try {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  } catch (e) {}
};

// Heavy tap — for committing actions (Proceed to Pay, major confirmations)
export const hapticHeavy = () => {
  try {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  } catch (e) {}
};

// Success buzz — for booking confirmed, payment success
export const hapticSuccess = () => {
  try {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch (e) {}
};

// Error buzz — for payment failures, validation errors
export const hapticError = () => {
  try {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  } catch (e) {}
};