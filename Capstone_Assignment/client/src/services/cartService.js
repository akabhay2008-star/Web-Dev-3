import api from './api';

export const cartService = {
  getCart: async () => {
    const { data } = await api.get('/cart');
    return data;
  },
  addItem: async (payload) => {
    const { data } = await api.post('/cart', payload);
    return data;
  },
  updateItem: async (itemId, quantity) => {
    const { data } = await api.put(`/cart/${itemId}`, { quantity });
    return data;
  },
  removeItem: async (itemId) => {
    const { data } = await api.delete(`/cart/${itemId}`);
    return data;
  },
  clearCart: async () => {
    const { data } = await api.delete('/cart');
    return data;
  },
};
