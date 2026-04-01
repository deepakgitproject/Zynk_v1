import { supabase } from './supabase';

// Get all available cleaners
export const getAvailableCleaners = async () => {
  const { data, error } = await supabase
    .from('cleaners')
    .select('*')
    .eq('is_available', true);

  if (error) return { success: false, error: error.message };
  return { success: true, data };
};

// Assign a random available cleaner to a booking
export const assignCleaner = async (bookingId) => {
  try {
    // Get available cleaners
    const { data: cleaners, error } = await supabase
      .from('cleaners')
      .select('*')
      .eq('is_available', true);

    if (error || !cleaners || cleaners.length === 0) {
      return { success: false, error: 'No cleaners available' };
    }

    // Pick a random cleaner
    const cleaner = cleaners[Math.floor(Math.random() * cleaners.length)];

    // Assign cleaner to booking and update status
    const { data, error: updateError } = await supabase
        .from('bookings')
        .update({
            cleaner_id: cleaner.id,
            status: 'ASSIGNED',
        })
        .eq('id', bookingId)
        .select();

    if (updateError) return { success: false, error: updateError.message };
    return { success: true, data, cleaner };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get cleaner details for a booking
export const getBookingCleaner = async (bookingId) => {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      cleaner:cleaner_id (
        id, name, phone, avatar_url, rating, total_jobs, experience
      )
    `)
    .eq('id', bookingId)
    .single();

  if (error) return { success: false, error: error.message };
  return { success: true, data };
};