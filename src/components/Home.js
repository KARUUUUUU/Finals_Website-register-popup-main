import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FiClock, FiMapPin, FiTruck, FiZap, FiChevronDown } from 'react-icons/fi';
import { API_URL, formatPrice, FREE_DELIVERY_MIN } from '../api';
import beverages from '../data/beverages';
import { DrinkCard, MerchCard } from './ProductCard';
import '../css_files/Home.css';

const perks = [
  { icon: FiClock, title: 'Open till 4 AM', text: 'Extra hours, literally. 24/7 on weekends.' },
  { icon: FiMapPin, title: '4 stores in Japan', text: 'Order ahead, pick up in Tokyo, Kyoto, Osaka or Sapporo.' },
  { icon: FiTruck, title: 'Free delivery', text: `On orders over ${formatPrice(FREE_DELIVERY_MIN)}.` },
  { icon: FiZap, title: 'Member drops', text: 'Sign up for exclusive merch and early flavours.' },
];

const Home = ({ onEnterCafeClick }) => {
  const [displayedText, setDisplayedText] = useState('');
  const [merch, setMerch] = useState([]);
  const fullText = 'EXTRA HOURS';

  useEffect(() => {
    let index = 0;
    const intervalId = setInterval(() => {
      setDisplayedText(fullText.slice(0, index + 1));
      index += 1;
      if (index === fullText.length) clearInterval(intervalId);
    }, 200);
    return () => clearInterval(intervalId);
  }, [fullText]);

  useEffect(() => {
    axios.get(`${API_URL}/api/products`)
      .then(({ data }) => setMerch(data.sort((a, b) => b.price - a.price).slice(0, 4)))
      .catch(() => setMerch([]));
  }, []);

  return (
    <div className="eh-home">
      <section className="eh-hero">
        <div className="eh-hero__veil" />
        <div className="eh-hero__content">
          <span className="eh-kicker">Now brewing · 東京 · 京都 · 大阪 · 札幌</span>
          <h1 className="eh-hero__title">{displayedText}<span className="eh-hero__cursor" /></h1>
          <h2 className="eh-hero__sub">A CYBERPUNK THEMED CAFE BASED IN THE HEART OF JAPAN</h2>
          <div className="eh-hero__ctas">
            <Link to="/beverages" className="eh-btn eh-btn--primary">Order drinks</Link>
            <Link to="/about-us" onClick={onEnterCafeClick} className="eh-btn eh-btn--ghost">Enter cafe</Link>
          </div>
        </div>
        <a href="#eh-perks" className="eh-hero__scroll" aria-label="Scroll down"><FiChevronDown size={26} /></a>
      </section>

      <section id="eh-perks" className="eh-perks">
        <div className="eh-container eh-perks__grid">
          {perks.map(({ icon: Icon, title, text }) => (
            <div key={title} className="eh-perk">
              <Icon size={22} />
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="eh-section">
        <div className="eh-container">
          <div className="eh-section-head">
            <div>
              <span className="eh-kicker">Fuel for the night shift</span>
              <h2 className="eh-title">Bestselling drinks</h2>
            </div>
            <Link to="/beverages" className="eh-link">Full menu →</Link>
          </div>
          <div className="eh-grid eh-grid--4">
            {beverages.slice(0, 4).map((drink) => <DrinkCard key={drink.id} drink={drink} />)}
          </div>
        </div>
      </section>

      <section className="eh-promo">
        <div className="eh-container eh-promo__inner">
          <div>
            <span className="eh-kicker">Limited drop</span>
            <h2 className="eh-title">Wear the neon.</h2>
            <p className="eh-subtitle">Tees, tumblers and totes designed in-house, plus our first collab with Rancid Nation. Once they’re gone, they’re gone.</p>
          </div>
          <Link to="/merchandise" className="eh-btn eh-btn--primary">Shop merch</Link>
        </div>
      </section>

      {merch.length > 0 && (
        <section className="eh-section">
          <div className="eh-container">
            <div className="eh-section-head">
              <div>
                <span className="eh-kicker">Merch</span>
                <h2 className="eh-title">Fresh off the line</h2>
              </div>
              <Link to="/merchandise" className="eh-link">View all →</Link>
            </div>
            <div className="eh-grid eh-grid--4">
              {merch.map((product) => <MerchCard key={product._id} product={product} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
