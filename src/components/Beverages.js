import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiZap } from 'react-icons/fi';
import codeImage from '../Images/code.png';
import rock2Image from '../Images/rock2.png';
import rock3Image from '../Images/rock3.png';
import stageImage from '../Images/stage.png';
import beverages from '../data/beverages';
import { useShop } from '../context/ShopContext';
import { formatPrice } from '../api';
import { DrinkCard } from './ProductCard';
import '../css_files/Beverages.css';

const Beverages = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  // While a change animates: the drink we're turning away from, and which way the can turns
  const [spin, setSpin] = useState(null);
  const indexRef = useRef(0); // latest index, so quick repeated clicks each move one drink
  const { openQuickAdd } = useShop();
  const current = beverages[currentIndex];
  const currentLine = { productId: current.id, name: current.name, price: current.price, image: current.canImage };

  useEffect(() => {
    document.body.classList.add('drinks-page');
    return () => document.body.classList.remove('drinks-page');
  }, []);

  const go = (step) => {
    const from = indexRef.current;
    const next = (from + step + beverages.length) % beverages.length;
    indexRef.current = next;
    setSpin((s) => ({ from, dir: step > 0 ? 'next' : 'prev', n: (s?.n || 0) + 1 }));
    setCurrentIndex(next);
  };

  return (
    <div className="bev-page">
      {/* Header Section */}
      <div className="bev-header">
        <div className="left">
          <h1>DRINKS</h1>
          <p className="left-text">{current.description}</p>
          <div className="bev-feature">
            <span className="bev-feature__count">{String(currentIndex + 1).padStart(2, '0')} / {beverages.length}</span>
            <h2 className="bev-feature__name"><Link to={`/beverages/${current.id}`}>{current.name}</Link></h2>
            <span className="eh-price bev-feature__price">{formatPrice(current.price)}</span>
            <div className="bev-feature__buy">
              <button className="eh-btn eh-btn--primary" onClick={() => openQuickAdd(currentLine)}>
                <FiPlus /> Add to cart
              </button>
              <button className="eh-btn eh-btn--ghost" onClick={() => openQuickAdd(currentLine, 'buy')}>
                <FiZap /> Buy now
              </button>
            </div>
          </div>
        </div>
        <div className="author">
          <h3>OUR MENU</h3>
          <div>
            <p>EXTRA</p>
            <p>HOURS</p>
          </div>
          <div>
            <p>DRINKS</p>
            <p>CATALOGUE</p>
          </div>
          <img src={codeImage} alt="Code" />
        </div>
      </div>

      {/* Banner Section */}
      <div className="banner">
        <div
          className={`product${spin && !spin.done ? ' is-spinning' : ''}`}
          onMouseEnter={() => spin?.done && setSpin(null)}
        >
          <div className="soda" style={{ '--url': `url(${current.canImage})` }}></div>
          <div className="soda" style={{ '--url': `url(${current.canImage})` }}></div>
          {spin && (
            // The old label slides out and the new one slides in, as if the can turns to the next drink.
            // It stays on its last frame (identical to the can underneath) until the next hover.
            <div
              key={spin.n}
              className={`soda soda--spin soda--spin-${spin.dir}`}
              style={{ '--from': `url(${beverages[spin.from].canImage})`, '--to': `url(${current.canImage})` }}
              onAnimationEnd={() => setSpin((s) => s && { ...s, done: true })}
            ></div>
          )}
        </div>

        <div className="rock">
          <img src={stageImage} alt="stage" />
          <img src={rock2Image} alt="Rock 2" />
          <img src={rock3Image} alt="Rock 3" />
        </div>

        {/* Previous / next drink */}
        <button className="next-arrow prev-arrow" onClick={() => go(-1)} aria-label="Previous drink">
          <svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" fill="currentColor" viewBox="0 0 24 24">
            <path d="M14 6l-6 6 6 6" />
          </svg>
        </button>
        <button className="next-arrow" onClick={() => go(1)} aria-label="Next drink">
          <svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" fill="currentColor" viewBox="0 0 24 24">
            <path d="M10 6l6 6-6 6" />
          </svg>
        </button>
      </div>

      {/* Full menu */}
      <section className="eh-section bev-menu">
        <div className="eh-container">
          <div className="eh-section-head">
            <div>
              <span className="eh-kicker">Cold & charged</span>
              <h2 className="eh-title">The full menu</h2>
            </div>
            <p className="eh-subtitle">Every can is served ice-cold in store or delivered chilled.</p>
          </div>
          <div className="eh-grid">
            {beverages.map((drink) => <DrinkCard key={drink.id} drink={drink} />)}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Beverages;
