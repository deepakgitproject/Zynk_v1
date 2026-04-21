import { supabase } from './supabase';

// Fetch all services
export const fetchServices = async () => {
  try {
    const { data, error } = await supabase
      .from('services')
      // Home screen only needs these fields — skip heavy 'description' and 'includes' JSON
      .select('id, name, price, description, image_url, category, estimated_time, includes, popular')
      .order('created_at', { ascending: true });

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Fetch single service by id
export const fetchServiceById = async (id) => {
  try {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};