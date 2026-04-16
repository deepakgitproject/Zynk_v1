import { supabase } from './supabase';

/**
 * Fetch all active support contacts (email, phone numbers) ordered by display_order.
 * 
 * @returns {Promise<{success: boolean, data?: Array, error?: string}>}
 */
export const fetchSupportContacts = async () => {
  try {
    const { data, error } = await supabase
      .from('support_contacts')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (error) {
      console.error('Failed to fetch support contacts:', error.message);
      return { success: false, error: error.message };
    }

    return { success: true, data: data || [] };
  } catch (e) {
    console.error('Unexpected error fetching support contacts:', e.message);
    return { success: false, error: e.message };
  }
};

/**
 * Fetch all active FAQs ordered by display_order.
 * 
 * @returns {Promise<{success: boolean, data?: Array, error?: string}>}
 */
export const fetchSupportFaqs = async () => {
  try {
    const { data, error } = await supabase
      .from('support_faqs')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (error) {
      console.error('Failed to fetch support FAQs:', error.message);
      return { success: false, error: error.message };
    }

    return { success: true, data: data || [] };
  } catch (e) {
    console.error('Unexpected error fetching support FAQs:', e.message);
    return { success: false, error: e.message };
  }
};