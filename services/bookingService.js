import { supabase } from './supabase';

// Create a new booking
export const createBooking = async (bookingData) => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .insert([bookingData])
      .select()
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Fetch bookings for a user
export const fetchUserBookings = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Fetch single booking by id
export const fetchBookingById = async (id) => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Update booking status
export const updateBookingStatus = async (id, status) => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .update({ status })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Generate random OTP
export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Fetch bookings with service details (single query instead of N+1)
export const fetchUserBookingsWithServices = async (userId) => {
  try {
    const { data: bookings, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Collect all unique service IDs across every booking
    const allServiceIds = [...new Set(
      bookings.flatMap(b => b.service_ids || [])
    )];

    // Single query for ALL services at once
    let servicesMap = {};
    if (allServiceIds.length > 0) {
      const { data: services } = await supabase
        .from('services')
        .select('id, name, price')
        .in('id', allServiceIds);

      if (services) {
        services.forEach(s => { servicesMap[s.id] = s; });
      }
    }

    // Map services back to each booking in memory
    const bookingsWithServices = bookings.map(booking => ({
      ...booking,
      services: (booking.service_ids || [])
        .map(id => servicesMap[id])
        .filter(Boolean),
    }));

    return { success: true, data: bookingsWithServices };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Fetch ACTIVE bookings for a user (PENDING, ASSIGNED, IN_PROGRESS)
// Used by the Track tab to show what the user currently has in-progress
export const fetchActiveBookings = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('user_id', userId)
      .in('status', ['PENDING', 'ASSIGNED', 'IN_PROGRESS'])
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { success: true, data: data || [] };
  } catch (error) {
    return { success: false, error: error.message };
  }
};