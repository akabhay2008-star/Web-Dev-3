import api from './api';

export const addressService = {
  getAll: async () => {
    const { data } = await api.get('/addresses');
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post('/addresses', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/addresses/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/addresses/${id}`);
    return data;
  },
  setDefault: async (id) => {
    const { data } = await api.patch(`/addresses/${id}/default`);
    return data;
  },
};
