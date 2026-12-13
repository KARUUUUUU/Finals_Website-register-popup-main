import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiShoppingBag, FiX } from 'react-icons/fi';
import { useShop } from '../context/ShopContext';
import { formatPrice } from '../api';
import { CartLine, FreeDeliveryBar } from './CartParts';
import { LogoLoader } from './Logo';

// Slide-out mini cart, opened from the bag icon in the navbar.
const CartDrawer = () => {
  const { items, cartLoading, count, subtotal, cartOpen, closeCart } = useShop();
  const navigate = useNavigate();

  useEffect(() => {
    if (!cartOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && closeCart();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [cartOpen, closeCart]);

  const go = (path) => {
    closeCart();
    navigate(path);
  };

  return (
    <>
      <div className={`eh-drawer-backdrop ${cartOpen ? 'eh-drawer-backdrop--open' : ''}`} onClick={closeCart} />
      <aside className={`eh-drawer ${cartOpen ? 'eh-drawer--open' : ''}`} aria-hidden={!cartOpen} aria-label="Shopping cart">
        <div className="eh-drawer__head">
          <h2 className="eh-drawer__title">YOUR CART<small>{count} {count === 1 ? 'item' : 'items'}</small></h2>
          <button className="eh-icon-btn" onClick={closeCart} aria-label="Close cart"><FiX size={18} /></button>
        </div>

        <div className="eh-drawer__body">
          {cartLoading ? (
            <LogoLoader label="Loading your cart" />
          ) : items.length === 0 ? (
            <div className="eh-empty">
              <FiShoppingBag size={44} />
              <h3>Your cart is empty</h3>
              <p>Grab a drink to keep you going past midnight.</p>
              <button className="eh-btn eh-btn--primary" onClick={() => go('/beverages')}>Browse drinks</button>
            </div>
          ) : (
            items.map((item) => <CartLine key={item._id} item={item} />)
          )}
        </div>

        {items.length > 0 && (
          <div className="eh-drawer__foot">
            <FreeDeliveryBar subtotal={subtotal} />
            <div className="eh-sum-row eh-sum-row--total"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
            <button className="eh-btn eh-btn--primary eh-btn--block" onClick={() => go('/checkout')}>Checkout</button>
            <button className="eh-btn eh-btn--ghost eh-btn--block" onClick={() => go('/cart')}>View full cart</button>
          </div>
        )}
      </aside>
    </>
  );
};

export default CartDrawer;
