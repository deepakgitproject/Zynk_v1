import RazorpayCheckout from 'react-native-razorpay';
import { Colors } from '../constants/theme';

/**
 * Opens Razorpay payment sheet and returns payment result.
 * 
 * @param {Object} params
 * @param {number} params.amount - Amount in rupees (not paise)
 * @param {string} params.description - Payment description
 * @param {Object} params.user - User object with email/phone/name
 * @returns {Promise<{success: boolean, paymentId?: string, error?: string, cancelled?: boolean}>}
 */
export const processRazorpayPayment = async ({ amount, description, user }) => {
  const options = {
    description: description || 'Zynkly Cleaning Service',
    image: 'https://avaaxxlwfsgceqzegxru.supabase.co/storage/v1/object/public/avatars/zynkly-logo.png',
    currency: 'INR',
    key: process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID,
    amount: Math.round(amount * 100), // Razorpay takes amount in paise — Math.round prevents floating point bugs
    name: 'Zynkly',
    prefill: {
      email: user?.email || '',
      contact: user?.phone || '',
      name: user?.user_metadata?.name || user?.email || '',
    },
    theme: { color: Colors.primary },
    // Show UPI app icons (PhonePe, GPay, Paytm) as tappable buttons
    config: {
      display: {
        blocks: {
          upi_block: {
            name: 'Pay using UPI Apps',
            instruments: [
              {
                method: 'upi',
                flows: ['intent', 'collect'],
                apps: ['google_pay', 'phonepe', 'paytm'],
              },
            ],
          },
        },
        sequence: ['block.upi_block'],
        preferences: {
          show_default_blocks: true, // keep cards, netbanking, UPI Collect as fallback
        },
      },
    },
  };

  try {
    const paymentData = await RazorpayCheckout.open(options);
    return {
      success: true,
      paymentId: paymentData.razorpay_payment_id,
    };
  } catch (error) {
    // Check if user cancelled
    const isCancelled =
      error?.code === 'PAYMENT_CANCELLED' ||
      error?.description?.toLowerCase().includes('cancel');

    return {
      success: false,
      cancelled: isCancelled,
      error: isCancelled
        ? 'Payment cancelled by user'
        : 'Payment failed. Please try again.',
    };
  }
};