import { create } from 'zustand';
import { supabase } from '../services/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AVATAR_KEY = 'zynkly_avatar_url';

const useAuthStore = create((set, get) => ({
  user: null,
  session: null,
  isLoading: false,
  isAuthenticated: false,
  avatarUrl: null,

  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setSession: (session) => set({ session }),
  setLoading: (isLoading) => set({ isLoading }),

  // Call this after uploading a new avatar
  setAvatarUrl: async (url) => {
    // Append timestamp to bust expo-image's cache, since the storage URL
    // stays the same across uploads (filename is always {userId}/avatar.jpg)
    const freshUrl = url ? `${url}?t=${Date.now()}` : url;
    set({ avatarUrl: freshUrl });
    if (freshUrl) await AsyncStorage.setItem(AVATAR_KEY, freshUrl);
  },

  // Load avatar from AsyncStorage
  loadAvatar: async () => {
    try {
      const url = await AsyncStorage.getItem(AVATAR_KEY);
      if (url) set({ avatarUrl: url });
    } catch (e) {
      console.error('Failed to load cached avatar:', e.message);
    }
  },

  initialize: async () => {
    set({ isLoading: true });

    // Load cached avatar immediately
    let cachedAvatar = null;
    try {
      cachedAvatar = await AsyncStorage.getItem(AVATAR_KEY);
      if (cachedAvatar) set({ avatarUrl: cachedAvatar });
    } catch (e) {
      console.error('Failed to read cached avatar on init:', e.message);
    }

    const { data: { session } } = await supabase.auth.getSession();
    set({
      session,
      user: session?.user ?? null,
      isAuthenticated: !!session,
      isLoading: false,
    });

    // If no cached avatar but user is logged in, fetch from Supabase
    if (!cachedAvatar && session?.user) {
      try {
        const { data } = await supabase
          .from('users')
          .select('avatar_url')
          .eq('id', session.user.id)
          .single();
        if (data?.avatar_url) {
          // Add timestamp to bust image cache
          const freshUrl = data.avatar_url + '?t=' + Date.now();
          set({ avatarUrl: freshUrl });
          await AsyncStorage.setItem(AVATAR_KEY, freshUrl);
        }
      } catch (e) {
        console.error('Failed to fetch avatar from Supabase:', e.message);
      }
    }

    supabase.auth.onAuthStateChange((_event, session) => {
      set({
        session,
        user: session?.user ?? null,
        isAuthenticated: !!session,
      });
    });
  },

  signOut: async () => {
    await supabase.auth.signOut();
    await AsyncStorage.removeItem(AVATAR_KEY);
    set({ user: null, session: null, isAuthenticated: false, avatarUrl: null });
  },
}));

export default useAuthStore;