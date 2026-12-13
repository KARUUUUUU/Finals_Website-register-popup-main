import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiCheckCircle, FiLock, FiMapPin, FiTruck, FiZap, FiShoppingBag } from 'react-icons/fi';
import { useShop } from '../context/ShopContext';
import { API_URL, formatPrice, FREE_DELIVERY_MIN, DELIVERY_FEE } from '../api';
import SafeImg from './SafeImg';
import { LogoLoader } from './Logo';
import '../css_files/Cart.css';

const STORES = [
  'Extra Hours Tokyo — 123 Oni Circuit Street',
  'Extra Hours Kyoto — 456 Chrome Blossom Street',
  'Extra Hours Osaka — 103 Midnight Spectrum Alley',
  'Extra Hours Sapporo — 241 Shiro Hive Avenue',
];

const Checkout = () => {
  const { user, items: cartItems, cartLoading, count: cartCount, clearCart, openLogin, openSignUp } = useShop();
  const location = useLocation();
  const navigate = useNavigate();
  // Buy now sends a single item in the page state; otherwise this checks out the cart.
  const buyNowItems = location.state?.buyNow;
  const isBuyNow = Array.isArray(buyNowItems) && buyNowItems.length > 0;
  const items = isBuyNow ? buyNowItems : cartItems;
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const [fulfillment, setFulfillment] = useState('pickup');
  const [form, setForm] = useState({ name: user?.name || '', phone: '', address: '', store: STORES[0], notes: '' });
  const [placing, setPlacing] = useState(false);
  const [order, setOrder] = useState(null);

  // Fill in the name once someone signs in from this page.
  useEffect(() => {
    if (user?.name) setForm((f) => (f.name ? f : { ...f, name: user.name }));
  }, [user]);

  const deliveryFee = fulfillment === 'delivery' && subtotal < FREE_DELIVERY_MIN ? DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const placeOrder = async (e) => {
    e.preventDefault();
    setPlacing(true);
    try {
      const { data } = await axios.post(`${API_URL}/api/orders`, {
        userId: user.id,
        customer: { name: form.name, phone: form.phone, address: fulfillment === 'delivery' ? form.address : null, notes: form.notes },
        fulfillment,
        store: fulfillment === 'pickup' ? form.store : null,
        items,
        source: isBuyNow ? 'buyNow' : 'cart',
      });
      setOrder(data.order);
      if (isBuyNow) {
        // Drop the item from the page state so a refresh or Back can't re-buy it
        navigate('/checkout', { replace: true, state: null });
      } else {
        clearCart();
      }
      window.scrollTo(0, 0);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not place your order');
    } finally {
      setPlacing(false);
    }
  };

  if (order) {
    return (
      <div className="eh-page eh-cartpage">
        <div className="eh-container">
          <div className="eh-panel eh-confirm">
            <FiCheckCircle size={56} />
            <span className="eh-kicker">Order confirmed</span>
            <h1 className="eh-title">Thanks, {order.customer.name.split(' ')[0]}!</h1>
            <p className="eh-subtitle">
              Order <strong>#{order._id.slice(0, 8).toUpperCase()}</strong> is in.{' '}
              {order.fulfillment === 'pickup'
                ? `Pick it up at ${order.store.split(' — ')[0]} — we’ll text ${order.customer.phone} when it’s ready.`
                : `It’s heading to ${order.customer.address}.`}
            </p>
            <div className="eh-confirm__total">Total due on {order.fulfillment}: <strong>{formatPrice(order.total)}</strong></div>
            <div className="eh-cartpage__empty-ctas">
              <Link to="/beverages" className="eh-btn eh-btn--primary">Order more</Link>
              <Link to="/" className="eh-btn eh-btn--ghost">Back to home</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // A signed-in cart is still on its way: wait for it rather than saying it is empty.
  if (!isBuyNow && cartLoading) {
    return (
      <div className="eh-page eh-cartpage">
        <div className="eh-container"><LogoLoader label="Loading your cart" /></div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="eh-page eh-cartpage">
        <div className="eh-container">
          <div className="eh-panel eh-empty">
            <h3>Nothing to check out</h3>
            <p>Your cart is empty.</p>
            <Link to="/beverages" className="eh-btn eh-btn--primary">Browse drinks</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="eh-page eh-cartpage">
      <div className="eh-container">
        <span className="eh-kicker">Secure checkout</span>
        <h1 className="eh-title">Checkout</h1>
        {isBuyNow && (
          <div className="eh-buynow-note">
            <FiZap />
            <span>
              <strong>Buy now:</strong> you’re checking out just this item. It won’t be added to your cart
              {cartCount > 0 ? `, and ${cartCount === 1 ? 'the item in your cart stays' : `the ${cartCount} items in your cart stay`} there.` : '.'}
            </span>
            {cartCount > 0 && (
              <Link to="/checkout" className="eh-buynow-note__link"><FiShoppingBag /> Check out cart instead</Link>
            )}
          </div>
        )}

        <div className="eh-cartpage__grid">
          {!user ? (
            <div className="eh-panel eh-gate">
              <FiLock size={36} />
              <h3>Sign in to place your order</h3>
              <p>Your cart is saved — it will move to your account when you sign in.</p>
              <div className="eh-cartpage__empty-ctas">
                <button className="eh-btn eh-btn--primary" onClick={openLogin}>Sign in</button>
                <button className="eh-btn eh-btn--ghost" onClick={openSignUp}>Create account</button>
              </div>
            </div>
          ) : (
            <form className="eh-panel eh-checkout" onSubmit={placeOrder}>
              <h2 className="eh-checkout__step"><span>01</span> How do you want it?</h2>
              <div className="eh-choice">
                <label className={`eh-choice__opt ${fulfillment === 'pickup' ? 'eh-choice__opt--on' : ''}`}>
                  <input type="radio" name="fulfillment" value="pickup" checked={fulfillment === 'pickup'} onChange={() => setFulfillment('pickup')} />
                  <FiMapPin size={20} />
                  <span><strong>Store pickup</strong><small>Free · ready in ~15 min</small></span>
                </label>
                <label className={`eh-choice__opt ${fulfillment === 'delivery' ? 'eh-choice__opt--on' : ''}`}>
                  <input type="radio" name="fulfillment" value="delivery" checked={fulfillment === 'delivery'} onChange={() => setFulfillment('delivery')} />
                  <FiTruck size={20} />
                  <span><strong>Delivery</strong><small>{subtotal >= FREE_DELIVERY_MIN ? 'Free' : formatPrice(DELIVERY_FEE)} · 1–2 days</small></span>
                </label>
              </div>

              <h2 className="eh-checkout__step"><span>02</span> Your details</h2>
              <div className="eh-fields">
                <label className="eh-field">Full name
                  <input required value={form.name} onChange={set('name')} autoComplete="name" />
                </label>
                <label className="eh-field">Mobile number
                  <input required type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" placeholder="09XX XXX XXXX" />
                </label>
                {fulfillment === 'pickup' ? (
                  <label className="eh-field eh-field--wide">Pickup store
                    <select value={form.store} onChange={set('store')}>
                      {STORES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </label>
                ) : (
                  <label className="eh-field eh-field--wide">Delivery address
                    <textarea required rows={3} value={form.address} onChange={set('address')} autoComplete="street-address" />
                  </label>
                )}
                <label className="eh-field eh-field--wide">Order notes <small>(optional)</small>
                  <input value={form.notes} onChange={set('notes')} placeholder="Less ice, extra straw…" />
                </label>
              </div>

              <h2 className="eh-checkout__step"><span>03</span> Payment</h2>
              <div className="eh-choice__opt eh-choice__opt--on eh-choice__opt--static">
                <span><strong>Cash on {fulfillment}</strong><small>Pay when you receive your order.</small></span>
              </div>

              <button type="submit" className="eh-btn eh-btn--primary eh-btn--block eh-checkout__submit" disabled={placing}>
                {placing ? <LogoLoader inline label="Placing order…" /> : `Place order · ${formatPrice(total)}`}
              </button>
            </form>
          )}

          <aside className="eh-panel eh-summary">
            <h2 className="eh-summary__title">Order summary</h2>
            <div className="eh-summary__items">
              {items.map((item) => (
                <div key={item._id} className="eh-summary__item">
                  <div className="eh-summary__thumb">
                    <SafeImg src={item.image} alt="" />
                    <span>{item.quantity}</span>
                  </div>
                  <div className="eh-summary__name">
                    {item.name}
                    {item.size && <small>{item.size}</small>}
                  </div>
                  <div className="eh-summary__price">{formatPrice(item.price * item.quantity)}</div>
                </div>
              ))}
            </div>
            <div className="eh-sum-row"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
            <div className="eh-sum-row"><span>{fulfillment === 'pickup' ? 'Pickup' : 'Delivery'}</span><strong>{deliveryFee ? formatPrice(deliveryFee) : 'Free'}</strong></div>
            <div className="eh-sum-row eh-sum-row--total"><span>Total</span><strong>{formatPrice(total)}</strong></div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
