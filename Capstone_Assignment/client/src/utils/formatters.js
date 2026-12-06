export const formatPrice = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
};

export const formatDate = (dateInput) => {
  if (!dateInput) return '—';
  return new Date(dateInput).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatDateTime = (dateInput) => {
  if (!dateInput) return '—';
  return new Date(dateInput).toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  const mediaBase = (import.meta.env.VITE_MEDIA_URL || '').replace(/\/$/, '');
  return `${mediaBase}${path.startsWith('/') ? path : `/${path}`}`;
};

export const getStockMeta = (stock) => {
  if (stock <= 0) {
    return { label: 'Out of Stock', tone: 'danger' };
  }
  if (stock <= 5) {
    return { label: `Only ${stock} left`, tone: 'warning' };
  }
  return { label: 'In Stock', tone: 'success' };
};

export const extractErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  return error?.response?.data?.message || error?.message || fallback;
};
