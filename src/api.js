// Backend location and shared helpers for the shop.
export const API_URL = 'http://localhost:5000';

// Prices are stored as plain numbers; this is the one place the currency is set.
export const formatPrice = (value) =>
  `₱${Number(value || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const productImage = (product) =>
  (product?.images && product.images[0]) || product?.image || '';

// Delivery rules used by the cart and checkout.
export const FREE_DELIVERY_MIN = 1500;
export const DELIVERY_FEE = 80;
