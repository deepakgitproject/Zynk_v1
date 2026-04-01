import { create } from 'zustand';

const useCartStore = create((set, get) => ({
  items: [],

  addItem: (service) => {
    const qty = service.quantity || 1;
    const existing = get().items.find(item => item.id === service.id);
    if (existing) {
      set({
        items: get().items.map(item =>
          item.id === service.id
            ? { ...item, quantity: item.quantity + qty }
            : item
        ),
      });
    } else {
      set({ items: [...get().items, { ...service, quantity: qty }] });
    }
  },

  increaseQuantity: (id) => {
    set({
      items: get().items.map(item =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item
      ),
    });
  },

  decreaseQuantity: (id) => {
    const item = get().items.find(item => item.id === id);
    if (item.quantity === 1) {
      set({ items: get().items.filter(item => item.id !== id) });
    } else {
      set({
        items: get().items.map(item =>
          item.id === id ? { ...item, quantity: item.quantity - 1 } : item
        ),
      });
    }
  },

  removeItem: (id) => {
    set({ items: get().items.filter(item => item.id !== id) });
  },

  clearCart: () => set({ items: [] }),

  getTotalItems: () => {
    return get().items.reduce((sum, item) => sum + item.quantity, 0);
  },

  getTotalPrice: () => {
    return get().items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  },
}));

export default useCartStore;