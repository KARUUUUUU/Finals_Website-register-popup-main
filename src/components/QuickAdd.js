import React, { useEffect, useState } from 'react';
import { FiX, FiShoppingCart, FiZap } from 'react-icons/fi';
import { useShop } from '../context/ShopContext';
import { formatPrice } from '../api';
import { QtyStepper } from './CartParts';
import { LogoLoader } from './Logo';
import SafeImg from './SafeImg';

// Centred popup opened by the "Add" buttons: pick a quantity, see the total, then add.
// Clicking the greyed-out page around it doesn't close it: the popup shakes and glows red instead.
const QuickAddPanel = ({ product, mode, onClose }) => {
  const buying = mode === 'buy';
  const { addItem, buyNow } = useShop();
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  // Each outside click bumps `nudges`, which remounts the panel so the shake restarts even mid-shake
  const [nudges, setNudges] = useState(0);
  const [shaking, setShaking] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // "Add" puts it in the cart; "Buy now" goes straight to checkout with only this item
  const confirm = async () => {
    if (buying) {
      onClose();
      buyNow(product, qty);
      return;
    }
    setBusy(true);
    const ok = await addItem(product, qty);
    setBusy(false);
    if (!ok) return;
    onClose();
  };

  const onBackdrop = (e) => {
    if (e.target !== e.currentTarget) return;
    setNudges((n) => n + 1);
    setShaking(true);
  };

  return (
    <div className="eh-quick-backdrop" onMouseDown={onBackdrop}>
    <div
      key={nudges}
      className={`eh-quick${shaking ? ' is-nudged' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={`Add ${product.name} to cart`}
      onAnimationEnd={(e) => e.animationName === 'eh-quick-alarm' && setShaking(false)}
    >
      <button className="eh-quick__close" onClick={onClose} aria-label="Close"><FiX /></button>
      <div className="eh-quick__top">
        <SafeImg className="eh-quick__img" src={product.image} alt={product.name} />
        <div className="eh-quick__info">
          <p className="eh-quick__name">{product.name}</p>
          <p className="eh-quick__each">{formatPrice(product.price)} each</p>
        </div>
      </div>
      <div className="eh-quick__row">
        <QtyStepper value={qty} onChange={setQty} />
        <div className="eh-quick__total">
          <span>Total</span>
          <strong className="eh-price">{formatPrice(product.price * qty)}</strong>
        </div>
      </div>
      <button className="eh-btn eh-btn--primary eh-quick__add" onClick={confirm} disabled={busy}>
        {busy ? <LogoLoader inline label="Adding…" /> : buying ? <><FiZap /> Buy now</> : <><FiShoppingCart /> Add to cart</>}
      </button>
    </div>
    </div>
  );
};

const QuickAdd = () => {
  const { quickAdd, closeQuickAdd } = useShop();
  if (!quickAdd) return null;
  // key: a new product starts again at quantity 1
  return <QuickAddPanel key={quickAdd.key} product={quickAdd.product} mode={quickAdd.mode} onClose={closeQuickAdd} />;
};

export default QuickAdd;
