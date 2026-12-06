import api from './api';

export const productService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/products', { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/products/${id}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post('/products', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/products/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/products/${id}`);
    return data;
  },
  uploadImages: async (files) => {
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('images', file));
    const { data } = await api.post('/products/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  getReviews: async (productId) => {
    const { data } = await api.get(`/products/${productId}/reviews`);
    return data;
  },
  submitReview: async (productId, payload) => {
    const { data } = await api.post(`/products/${productId}/reviews`, payload);
    return data;
  },
  deleteReview: async (reviewId) => {
    const { data } = await api.delete(`/reviews/${reviewId}`);
    return data;
  },
};
