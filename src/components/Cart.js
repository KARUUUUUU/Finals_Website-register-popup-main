import React from 'react';
import { Link } from 'react-router-dom';
import { FiShoppingBag, FiArrowLeft } from 'react-icons/fi';
import { useShop } from '../context/ShopContext';
import { formatPrice } from '../api';
import { CartLine, FreeDeliveryBar } from './CartParts';
import { LogoLoader } from './Logo';
import '../css_files/Cart.css';

const Cart = () => {
  const { items, cartLoading, count, subtotal, clearCart } = useShop();

  return (
    <div className="eh-page eh-cartpage">
      <div className="eh-container">
        <span className="eh-kicker">{count} {count === 1 ? 'item' : 'items'}</span>
        <h1 className="eh-title">Your cart</h1>

        {cartLoading ? (
          <LogoLoader label="Loading your cart" />
        ) : items.length === 0 ? (
          <div className="eh-panel eh-empty">
            <FiShoppingBag size={48} />
            <h3>Your cart is empty</h3>
            <p>Looks like you haven’t picked anything yet.</p>
            <div className="eh-cartpage__empty-ctas">
              <Link to="/beverages" className="eh-btn eh-btn--primary">Browse drinks</Link>
              <Link to="/merchandise" className="eh-btn eh-btn--ghost">Shop merch</Link>
            </div>
          </div>
        ) : (
          <div className="eh-cartpage__grid">
            <div className="eh-panel">
              {items.map((item) => <CartLine key={item._id} item={item} />)}
              <div className="eh-cartpage__actions">
                <Link to="/merchandise" className="eh-link"><FiArrowLeft /> Continue shopping</Link>
                <button className="eh-line__remove" onClick={clearCart}>Clear cart</button>
              </div>
            </div>

            <aside className="eh-panel eh-summary">
              <h2 className="eh-summary__title">Order summary</h2>
              <div className="eh-sum-row"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
              <div className="eh-sum-row"><span>Delivery</span><strong>Calculated at checkout</strong></div>
              <div className="eh-sum-row eh-sum-row--total"><span>Total</span><strong>{formatPrice(subtotal)}</strong></div>
              <FreeDeliveryBar subtotal={subtotal} />
              <Link to="/checkout" className="eh-btn eh-btn--primary eh-btn--block">Proceed to checkout</Link>
              <p className="eh-summary__note">Pay with cash on pickup or delivery.</p>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
