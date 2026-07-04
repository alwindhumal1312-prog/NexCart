export const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const getDiscountPercent = (price, discountPrice) =>
  discountPrice ? Math.round(((price - discountPrice) / price) * 100) : 0;

export const truncate = (str, n) => (str.length > n ? str.slice(0, n) + '...' : str);

export const slugify = (str) =>
  str.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');

export const getErrorMessage = (err) =>
  err?.response?.data?.message || err?.message || 'Something went wrong';

export const getRatingColor = (rating) => {
  if (rating >= 4) return 'text-green-400';
  if (rating >= 3) return 'text-yellow-400';
  return 'text-red-400';
};

export const ORDER_STATUS_COLORS = {
  Pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  Processing: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  Shipped: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  Delivered: 'bg-green-500/20 text-green-400 border-green-500/30',
  Cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
  Refunded: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
};
