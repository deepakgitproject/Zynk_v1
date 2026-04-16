import { supabase } from './supabase';

/**
 * Fetch legal document content from Supabase.
 * 
 * @param {string} docType - Either 'privacy_policy' or 'terms_conditions'
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export const fetchLegalContent = async (docType) => {
  try {
    const { data, error } = await supabase
      .from('legal_content')
      .select('*')
      .eq('doc_type', docType)
      .single();

    if (error) {
      console.error('Failed to fetch legal content:', error.message);
      return { success: false, error: error.message };
    }

    return { success: true, data };
  } catch (e) {
    console.error('Unexpected error fetching legal content:', e.message);
    return { success: false, error: e.message };
  }
};