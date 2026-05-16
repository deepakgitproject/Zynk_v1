import { create } from 'zustand';
import { createBooking, fetchUserBookingsWithServices } from '../services/bookingService';
const useBookingStore = create((set, get) => ({
  currentBooking: null,
  bookings: [],
  isLoading: false,
  error: null,

  setCurrentBooking: (booking) => set({ currentBooking: booking }),

  createNewBooking: async (bookingData) => {
    set({ isLoading: true, error: null });
    const result = await createBooking(bookingData);
    if (result.success) {
      set({
        currentBooking: result.data,
        isLoading: false,
      });
      // Immediately sync local bookings list with Supabase
      get().loadUserBookings(result.data.user_id);
    } else {
      set({ error: result.error, isLoading: false });
    }
    return result;
  },

  loadUserBookings: async (userId) => {
    set({ isLoading: true, error: null });
    const result = await fetchUserBookingsWithServices(userId);
    if (result.success) {
      set({ bookings: result.data, isLoading: false });
    } else {
      set({ error: result.error, isLoading: false });
    }
  },

  clearCurrentBooking: () => set({ currentBooking: null }),
}));

export default useBookingStore;