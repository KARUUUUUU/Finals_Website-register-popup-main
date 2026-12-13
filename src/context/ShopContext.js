import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { API_URL, CURRENCY } from '../api';

// Shared shop state: who is signed in, the cart, and which overlay is open.
// Signing in happens on its own page (/signin, /signup); openLogin/openSignUp go there
// and remember the current page so the user comes back to it afterwards.
// Signed-in carts live in Firestore (via the backend); guest carts live in localStorage
// and are moved into the account when the guest signs in.

const ShopContext = createContext(null);
const GUEST_KEY = 'eh_guest_cart';
const CURRENCY_KEY = 'eh_guest_cart_currency';
const PHP_TO_JPY = 2.6; // the rate used when the shop switched from pesos to yen

const readUser = () => {
  const name = localStorage.getItem('userName');
  const id = localStorage.getItem('userId');
  return name && id ? { name, id } : null;
};

const readGuestCart = () => {
  try {
    const cart = JSON.parse(localStorage.getItem(GUEST_KEY)) || [];
    // Guest carts saved before the switch to yen hold peso prices: convert them once.
    if (localStorage.getItem(CURRENCY_KEY) !== CURRENCY) {
      const converted = cart.map((i) => ({ ...i, price: Math.round((i.price * PHP_TO_JPY) / 10) * 10 }));
      localStorage.setItem(GUEST_KEY, JSON.stringify(converted));
      localStorage.setItem(CURRENCY_KEY, CURRENCY);
      return converted;
    }
    return cart;
  } catch {
    return [];
  }
};

const lineKey = (productId, size) => `${productId}|${size || ''}`;

export function ShopProvider({ children }) {
  const [user, setUser] = useState(readUser);
  const [items, setItems] = useState(() => (readUser() ? [] : readGuestCart()));
  // True while a signed-in account's cart is being fetched, so pages can show the loader
  // instead of briefly saying the cart is empty.
  const [cartLoading, setCartLoading] = useState(() => Boolean(readUser()));
  const [cartOpen, setCartOpen] = useState(false);
  const [quickAdd, setQuickAdd] = useState(null); // { product, mode: 'add' | 'buy', key }: the quantity popup

  const fetchServerCart = useCallback(async (userId) => {
    const { data } = await axios.get(`${API_URL}/api/cart/${userId}`);
    setItems(data);
  }, []);

  // Keep the guest cart saved between visits.
  useEffect(() => {
    if (!user) localStorage.setItem(GUEST_KEY, JSON.stringify(items));
  }, [items, user]);

  // Load the account's cart on start-up and whenever someone signs in.
  useEffect(() => {
    if (!user) {
      setCartLoading(false);
      return;
    }
    setCartLoading(true);
    fetchServerCart(user.id)
      .catch(() => toast.error('Could not load your cart'))
      .finally(() => setCartLoading(false));
  }, [user, fetchServerCart]);

  const navigate = useNavigate();
  const location = useLocation();
  const locationRef = useRef(location);
  locationRef.current = location;

  const goToAuth = useCallback((path) => {
    const here = locationRef.current;
    const onAuthPage = here.pathname === '/signin' || here.pathname === '/signup';
    navigate(path, { state: onAuthPage ? here.state : { from: here } });
  }, [navigate]);

  // Called by the sign-in page with the login response. Saves the session, moves the
  // guest cart into the account, then marks the user as signed in. Returns once done
  // so the page can keep its loading state up until the cart is ready.
  const completeSignIn = useCallback(async ({ token, name, userId, message }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('userName', name);
    localStorage.setItem('userId', userId);
    const next = { name, id: userId };
    const guestItems = readGuestCart();
    try {
      for (const item of guestItems) {
        await axios.post(`${API_URL}/api/cart/add`, {
          productId: item.productId, name: item.name, price: item.price, image: item.image,
          size: item.size || null, quantity: item.quantity, userId: next.id,
        });
      }
      localStorage.removeItem(GUEST_KEY);
    } catch {
      toast.error('Some items from your guest cart could not be saved');
    }
    setUser(next);
    toast.success(message || `Welcome, ${name}!`);
  }, []);

  // Buy now: straight to checkout with only this item. It never goes into the cart;
  // the item rides along in the page's history state, so a refresh keeps it.
  const buyNow = useCallback((product, quantity = 1) => {
    const line = {
      productId: String(product.productId),
      name: product.name,
      price: Number(product.price),
      image: product.image,
      size: product.size || null,
    };
    setCartOpen(false);
    navigate('/checkout', { state: { buyNow: [{ ...line, _id: lineKey(line.productId, line.size), quantity }] } });
  }, [navigate]);

  const signOut = useCallback(() => {
    ['token', 'userName', 'userId'].forEach((key) => localStorage.removeItem(key));
    setUser(null);
    setItems([]);
    toast.info('Signed out');
  }, []);

  const addItem = useCallback(async (product, quantity = 1) => {
    const line = {
      productId: String(product.productId),
      name: product.name,
      price: Number(product.price),
      image: product.image,
      size: product.size || null,
    };
    try {
      if (user) {
        await axios.post(`${API_URL}/api/cart/add`, { ...line, quantity, userId: user.id });
        await fetchServerCart(user.id);
      } else {
        setItems((prev) => {
          const key = lineKey(line.productId, line.size);
          const found = prev.find((i) => i._id === key);
          if (found) return prev.map((i) => (i._id === key ? { ...i, quantity: i.quantity + quantity } : i));
          return [...prev, { ...line, _id: key, quantity }];
        });
      }
      toast.success(`${quantity > 1 ? `${quantity} × ` : ''}${line.name}${line.size ? ` (${line.size})` : ''} added to cart`);
      return true;
    } catch {
      toast.error('Could not add that item. Is the server running?');
      return false;
    }
  }, [user, fetchServerCart]);

  const updateQuantity = useCallback(async (item, quantity) => {
    if (quantity < 1) return;
    setItems((prev) => prev.map((i) => (i._id === item._id ? { ...i, quantity } : i)));
    if (user) {
      try {
        await axios.put(`${API_URL}/api/cart/update/${item._id}`, { quantity });
      } catch {
        toast.error('Could not update quantity');
        fetchServerCart(user.id);
      }
    }
  }, [user, fetchServerCart]);

  const removeItem = useCallback(async (item) => {
    setItems((prev) => prev.filter((i) => i._id !== item._id));
    if (user) {
      try {
        await axios.delete(`${API_URL}/api/cart/remove/${item._id}`);
      } catch {
        toast.error('Could not remove item');
        fetchServerCart(user.id);
      }
    }
  }, [user, fetchServerCart]);

  const clearCart = useCallback(async () => {
    setItems([]);
    if (user) await axios.delete(`${API_URL}/api/cart/clear/${user.id}`).catch(() => {});
  }, [user]);

  const value = useMemo(() => {
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    return {
      user, signOut,
      items, cartLoading, count, subtotal, addItem, updateQuantity, removeItem, clearCart, buyNow,
      cartOpen, openCart: () => setCartOpen(true), closeCart: () => setCartOpen(false),
      completeSignIn,
      openLogin: () => goToAuth('/signin'), openSignUp: () => goToAuth('/signup'),
      quickAdd,
      openQuickAdd: (product, mode = 'add') => setQuickAdd({ product, mode, key: Date.now() }),
      closeQuickAdd: () => setQuickAdd(null),
    };
  }, [user, signOut, items, cartLoading, addItem, updateQuantity, removeItem, clearCart, cartOpen, quickAdd, completeSignIn, goToAuth, buyNow]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export const useShop = () => useContext(ShopContext);
