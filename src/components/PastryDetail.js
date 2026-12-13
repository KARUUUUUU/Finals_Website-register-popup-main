import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiTruck, FiMapPin, FiShoppingBag, FiZap, FiStar, FiArrowLeft, FiSun, FiPlus } from 'react-icons/fi';
import pastries, { findPastry } from '../data/pastries';
import beverages from '../data/beverages';
import { formatPrice, FREE_DELIVERY_MIN } from '../api';
import { useShop } from '../context/ShopContext';
import { QtyStepper } from './CartParts';
import { LogoLoader } from './Logo';
import { PastryCard } from './ProductCard';
import '../css_files/ProductDetail.css';
import '../css_files/Pastries.css';

// Product page for one pastry: picture left, details right (same layout as merch),
// plus a "pairs well with" drink that can be added in one click.
const PastryDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem, openCart, openQuickAdd, buyNow } = useShop();
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false); // waiting on the server to add to the cart

  const pastry = findPastry(id);

  useEffect(() => {
    setQuantity(1);
    window.scrollTo(0, 0);
  }, [id]);

  if (!pastry) {
    return (
      <div className="eh-page eh-pdp">
        <div className="eh-container eh-empty">
          <h3>Pastry not found</h3>
          <p>It may have sold out for the night.</p>
          <Link to="/pastries" className="eh-btn eh-btn--primary">Back to pastries</Link>
        </div>
      </div>
    );
  }

  const drink = beverages.find((b) => b.id === pastry.pairsWith);
  // Same category first, then the rest, skipping this one
  const more = [
    ...pastries.filter((p) => p.id !== pastry.id && p.category === pastry.category),
    ...pastries.filter((p) => p.id !== pastry.id && p.category !== pastry.category),
  ].slice(0, 4);

  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/pastries'));

  const line = { productId: pastry.id, name: pastry.name, price: pastry.price, image: pastry.image };
  // Add to cart opens the cart; Buy now skips the cart and checks out this pastry alone
  const add = async (thenCheckout) => {
    if (thenCheckout) return buyNow(line, quantity);
    setAdding(true);
    const ok = await addItem(line, quantity);
    setAdding(false);
    if (ok) openCart();
  };

  return (
    <div className="eh-page eh-pdp eh-pastry-pdp" style={{ '--accent': pastry.color }}>
      <div className="eh-container">
        <div className="eh-pdp__top">
          <button type="button" className="eh-back" onClick={goBack}><FiArrowLeft size={16} /> Back</button>
          <nav className="eh-crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link><span>/</span>
            <Link to="/pastries">Pastries</Link><span>/</span>
            <span aria-current="page">{pastry.name}</span>
          </nav>
        </div>

        <div className="eh-pdp__grid">
          <div className="eh-pdp__gallery">
            <div className="eh-pdp__frame eh-pastry-pdp__frame">
              <img src={pastry.image} alt={pastry.name} />
            </div>
          </div>

          <div className="eh-pdp__info">
            <div className="eh-pdp__meta">
              <span className="eh-kicker">{pastry.category}</span>
              {pastry.featured && <span className="eh-card__featured eh-pdp__featured"><FiStar size={11} /> Featured</span>}
            </div>
            <h1 className="eh-pdp__name">{pastry.name}</h1>
            <div className="eh-pdp__price">{formatPrice(pastry.price)}</div>
            <p className="eh-pdp__desc">{pastry.description}</p>

            <div className="eh-option">
              <div className="eh-option__label">Contains</div>
              <ul className="eh-allergens">
                {pastry.contains.map((a) => <li key={a}>{a}</li>)}
              </ul>
            </div>

            <div className="eh-option">
              <div className="eh-option__label">Quantity</div>
              <div className="eh-pdp__qty">
                <QtyStepper value={quantity} onChange={setQuantity} large />
                <div className="eh-pdp__total">
                  <span>Total</span>
                  <strong className="eh-price">{formatPrice(pastry.price * quantity)}</strong>
                </div>
              </div>
            </div>
            <div className="eh-pdp__actions">
              <button className="eh-btn eh-btn--primary" onClick={() => add(false)} disabled={adding}>
                {adding ? <LogoLoader inline label="Adding…" /> : <><FiShoppingBag size={16} /> Add to cart</>}
              </button>
              <button className="eh-btn eh-btn--ghost" onClick={() => add(true)} disabled={adding}>
                <FiZap size={16} /> Buy now
              </button>
            </div>

            {drink && (
              <div className="eh-pairing">
                <Link to={`/beverages/${drink.id}`} className="eh-pairing__img">
                  <img src={drink.canImage} alt="" />
                </Link>
                <div className="eh-pairing__text">
                  <span>Pairs well with</span>
                  <Link to={`/beverages/${drink.id}`}>{drink.name}</Link>
                  <small>{formatPrice(drink.price)}</small>
                </div>
                <button
                  className="eh-add"
                  onClick={() => openQuickAdd({ productId: drink.id, name: drink.name, price: drink.price, image: drink.canImage })}
                  aria-label={`Add ${drink.name} to cart`}
                >
                  <FiPlus size={14} /> Add
                </button>
              </div>
            )}

            <ul className="eh-pdp__perks">
              <li><FiSun /><span><strong>Baked nightly</strong>Fresh from the oven at dusk</span></li>
              <li><FiTruck /><span><strong>Free delivery</strong>On orders over {formatPrice(FREE_DELIVERY_MIN)}</span></li>
              <li><FiMapPin /><span><strong>Free pickup</strong>Tokyo, Kyoto, Osaka & Sapporo</span></li>
            </ul>
          </div>
        </div>

        <section className="eh-section">
          <div className="eh-section-head">
            <div>
              <span className="eh-kicker">Still hungry?</span>
              <h2 className="eh-title">More pastries</h2>
            </div>
          </div>
          <div className="eh-grid eh-grid--4">{more.map((p) => <PastryCard key={p.id} pastry={p} />)}</div>
        </section>
      </div>
    </div>
  );
};

export default PastryDetail;
