import api from './api';

export const wishlistService = {
  getWishlist: async () => {
    const { data } = await api.get('/wishlist');
    return data;
  },
  addProduct: async (productId) => {
    const { data } = await api.post('/wishlist', { productId });
    return data;
  },
  removeProduct: async (productId) => {
    const { data } = await api.delete(`/wishlist/${productId}`);
    return data;
  },
};
