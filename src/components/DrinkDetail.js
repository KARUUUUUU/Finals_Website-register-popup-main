import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiTruck, FiMapPin, FiShoppingBag, FiZap, FiArrowLeft, FiThermometer } from 'react-icons/fi';
import beverages from '../data/beverages';
import { formatPrice, FREE_DELIVERY_MIN } from '../api';
import { useShop } from '../context/ShopContext';
import { QtyStepper } from './CartParts';
import { LogoLoader } from './Logo';
import { DrinkCard } from './ProductCard';
import rock2Image from '../Images/rock2.png';
import rock3Image from '../Images/rock3.png';
import stageImage from '../Images/stage.png';
import '../css_files/ProductDetail.css';
import '../css_files/DrinkDetail.css';

// Product page for one drink: details on the left, the can on its stage on the right.
// Hovering the scene turns the can (its label slides round), lifts it and pushes the
// rocks apart, like the drinks page.
function DrinkDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem, openCart, buyNow } = useShop();
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false); // waiting on the server to add to the cart

  const drink = beverages.find((b) => b.id === id);

  useEffect(() => {
    setQuantity(1);
    window.scrollTo(0, 0);
  }, [id]);

  if (!drink) {
    return (
      <div className="eh-page eh-pdp eh-dd">
        <div className="eh-container eh-empty">
          <h3>Drink not found</h3>
          <p>This drink may have left the menu.</p>
          <Link to="/beverages" className="eh-btn eh-btn--primary">Back to drinks</Link>
        </div>
      </div>
    );
  }

  const related = beverages.filter((b) => b.id !== drink.id).slice(0, 4);
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/beverages'));

  const line = { productId: drink.id, name: drink.name, price: drink.price, image: drink.canImage };
  // Add to cart opens the cart; Buy now skips the cart and checks out this drink alone
  const add = async (thenCheckout) => {
    if (thenCheckout) return buyNow(line, quantity);
    setAdding(true);
    const ok = await addItem(line, quantity);
    setAdding(false);
    if (ok) openCart();
  };

  return (
    <div className="eh-page eh-pdp eh-dd">
      <div className="eh-container">
        <div className="eh-pdp__top">
          <button type="button" className="eh-back" onClick={goBack}><FiArrowLeft size={16} /> Back</button>
          <nav className="eh-crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link><span>/</span>
            <Link to="/beverages">Drinks</Link><span>/</span>
            <span aria-current="page">{drink.name}</span>
          </nav>
        </div>

        <div className="eh-dd__grid">
          <div className="eh-pdp__info">
            <div className="eh-pdp__meta">
              <span className="eh-kicker">Energy drink</span>
              <span className="eh-card__tag">{drink.flavor}</span>
            </div>
            <h1 className="eh-pdp__name">{drink.name}</h1>
            <div className="eh-pdp__price">{formatPrice(drink.price)}</div>
            <p className="eh-pdp__desc">{drink.description}</p>

            <div className="eh-option">
              <div className="eh-option__label">Quantity</div>
              <div className="eh-pdp__qty">
                <QtyStepper value={quantity} onChange={setQuantity} large />
                <div className="eh-pdp__total">
                  <span>Total</span>
                  <strong className="eh-price">{formatPrice(drink.price * quantity)}</strong>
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

            <ul className="eh-pdp__perks">
              <li><FiThermometer /><span><strong>Ice-cold</strong>Served chilled in store</span></li>
              <li><FiTruck /><span><strong>Free delivery</strong>On orders over {formatPrice(FREE_DELIVERY_MIN)}</span></li>
              <li><FiMapPin /><span><strong>Free pickup</strong>Tokyo, Kyoto, Osaka & Sapporo</span></li>
            </ul>
          </div>

          <div className="eh-dd__scene" aria-label={`${drink.name} can`} role="img">
            <div className="eh-dd__set">
              <img className="eh-dd__rock eh-dd__rock--left" src={rock2Image} alt="" aria-hidden="true" />
              <img className="eh-dd__rock eh-dd__rock--right" src={rock3Image} alt="" aria-hidden="true" />
              <img className="eh-dd__stage" src={stageImage} alt="" aria-hidden="true" />
              <div className="eh-dd__can" style={{ '--url': `url(${drink.canImage})` }} />
            </div>
            <span className="eh-dd__hint">Hover to spin</span>
          </div>
        </div>

        <section className="eh-section">
          <div className="eh-section-head">
            <div>
              <span className="eh-kicker">Stay charged</span>
              <h2 className="eh-title">More drinks</h2>
            </div>
          </div>
          <div className="eh-grid eh-grid--4">{related.map((d) => <DrinkCard key={d.id} drink={d} />)}</div>
        </section>
      </div>
    </div>
  );
}

export default DrinkDetail;
