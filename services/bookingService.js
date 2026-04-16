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

// Fetch bookings with service details
export const fetchUserBookingsWithServices = async (userId) => {
  try {
    const { data: bookings, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Fetch service names for each booking
    const bookingsWithServices = await Promise.all(
      bookings.map(async (booking) => {
        const { data: services } = await supabase
          .from('services')
          .select('name, price')
          .in('id', booking.service_ids || []);

        return {
          ...booking,
          services: services || [],
        };
      })
    );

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