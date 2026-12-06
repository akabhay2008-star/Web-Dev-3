import api from './api';

export const orderService = {
  createOrder: async (payload) => {
    const { data } = await api.post('/orders', payload);
    return data;
  },
  processMockPayment: async (orderId, simulateOutcome, reason = '') => {
    const { data } = await api.post(`/orders/${orderId}/pay`, { simulateOutcome, reason });
    return data;
  },
  getMyOrders: async () => {
    const { data } = await api.get('/orders/my');
    return data;
  },
  getOrderById: async (id) => {
    const { data } = await api.get(`/orders/${id}`);
    return data;
  },
  cancelOrder: async (id) => {
    const { data } = await api.put(`/orders/${id}/cancel`);
    return data;
  },
  getAllOrders: async (params = {}) => {
    const { data } = await api.get('/orders', { params });
    return data;
  },
  updateOrderStatus: async (id, payload) => {
    const { data } = await api.put(`/orders/${id}/status`, payload);
    return data;
  },
};
