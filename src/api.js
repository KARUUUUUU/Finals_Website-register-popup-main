// Backend location and shared helpers for the shop.
export const API_URL = 'http://localhost:5000';

// Prices are stored as plain numbers in Japanese yen; this is the one place the currency is set.
// Yen has no minor unit, so prices are whole numbers: ¥1,300.
export const CURRENCY = 'JPY';
export const formatPrice = (value) =>
  `¥${Math.round(Number(value) || 0).toLocaleString('ja-JP')}`;

export const productImage = (product) =>
  (product?.images && product.images[0]) || product?.image || '';

// Delivery rules used by the cart and checkout.
export const FREE_DELIVERY_MIN = 4000;
export const DELIVERY_FEE = 200;
