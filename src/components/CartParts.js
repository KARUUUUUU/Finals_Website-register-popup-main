import React from 'react';
import { formatPrice, FREE_DELIVERY_MIN } from '../api';
import { useShop } from '../context/ShopContext';
import SafeImg from './SafeImg';

export const QtyStepper = ({ value, onChange, min = 1, max = 99, large = false }) => (
  <div className={`eh-qty ${large ? 'eh-qty--lg' : ''}`}>
    <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease quantity">−</button>
    <span aria-live="polite">{value}</span>
    <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">+</button>
  </div>
);

export const CartLine = ({ item }) => {
  const { updateQuantity, removeItem } = useShop();
  return (
    <div className="eh-line">
      <SafeImg className="eh-line__img" src={item.image} alt={item.name} />
      <div>
        <p className="eh-line__name">{item.name}</p>
        <p className="eh-line__meta">
          {item.size ? `Size ${item.size} · ` : ''}{formatPrice(item.price)} each
        </p>
        <QtyStepper value={item.quantity} onChange={(q) => updateQuantity(item, q)} />
      </div>
      <div>
        <div className="eh-line__price">{formatPrice(item.price * item.quantity)}</div>
        <button className="eh-line__remove" onClick={() => removeItem(item)}>Remove</button>
      </div>
    </div>
  );
};

export const FreeDeliveryBar = ({ subtotal }) => {
  const remaining = FREE_DELIVERY_MIN - subtotal;
  const pct = Math.min(100, (subtotal / FREE_DELIVERY_MIN) * 100);
  return (
    <div className="eh-free-bar">
      {remaining > 0
        ? <>Add <strong>{formatPrice(remaining)}</strong> more for free delivery</>
        : <><strong>Free delivery</strong> unlocked</>}
      <div className="eh-free-bar__track"><div className="eh-free-bar__fill" style={{ width: `${pct}%` }} /></div>
    </div>
  );
};
