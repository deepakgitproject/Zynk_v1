import { create } from 'zustand';
import { fetchAddresses, saveAddress, deleteAddress, setDefaultAddress } from '../services/addressService';

const useAddressStore = create((set, get) => ({
  addresses: [],
  selectedAddress: null,
  isLoading: false,

  loadAddresses: async (userId) => {
    set({ isLoading: true });
    const result = await fetchAddresses(userId);
    if (result.success) {
      const addresses = result.data;
      const defaultAddr = addresses.find(a => a.is_default) || addresses[0] || null;
      set({ addresses, selectedAddress: defaultAddr });
    }
    set({ isLoading: false });
  },

  addAddress: async (userId, address) => {
    const result = await saveAddress(userId, address);
    if (result.success) {
      await get().loadAddresses(userId);
    }
    return result;
  },

  removeAddress: async (userId, addressId) => {
    const result = await deleteAddress(userId, addressId);
    if (result.success) {
      await get().loadAddresses(userId);
    }
    return result;
  },

  makeDefault: async (userId, addressId) => {
    const result = await setDefaultAddress(userId, addressId);
    if (result.success) {
      await get().loadAddresses(userId);
    }
    return result;
  },

  setSelectedAddress: (address) => {
    set({ selectedAddress: address });
  },
}));

export default useAddressStore;