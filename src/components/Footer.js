import React from 'react';
import { Link } from 'react-router-dom';
import { FiInstagram, FiTwitter, FiYoutube } from 'react-icons/fi';
import Logo from './Logo';

const Footer = () => (
  <footer className="eh-footer">
    <div className="eh-container">
      <div className="eh-footer__grid">
        <div className="eh-footer__about">
          <Link to="/about-us" className="eh-brand" title="Our locations">
            <Logo size={38} />
            <span className="eh-brand__text">
              <span className="eh-brand__name">EXTRA<span>.</span>HOURS</span>
              <span className="eh-brand__tag">Cyber Café · Japan</span>
            </span>
          </Link>
          <p>A cyberpunk café fuelling night owls, gamers and creators across Japan with high-voltage drinks and exclusive merch.</p>
          <div className="eh-socials">
            <a className="eh-icon-btn" href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"><FiInstagram size={17} /></a>
            <a className="eh-icon-btn" href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter"><FiTwitter size={17} /></a>
            <a className="eh-icon-btn" href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube"><FiYoutube size={17} /></a>
          </div>
        </div>

        <div>
          <h4>Shop</h4>
          <ul>
            <li><Link to="/beverages">Drinks menu</Link></li>
            <li><Link to="/pastries">Pastries</Link></li>
            <li><Link to="/merchandise">Merchandise</Link></li>
            <li><Link to="/cart">Cart</Link></li>
            <li><Link to="/checkout">Checkout</Link></li>
          </ul>
        </div>

        <div>
          <h4>Stores</h4>
          <ul>
            <li><Link to="/about-us">Tokyo</Link></li>
            <li><Link to="/about-us">Kyoto</Link></li>
            <li><Link to="/about-us">Osaka</Link></li>
            <li><Link to="/about-us">Sapporo</Link></li>
          </ul>
        </div>

        <div>
          <h4>Opening hours</h4>
          <ul>
            <li>Mon – Thu · 4 PM – 4 AM</li>
            <li>Fri – Sat · Open 24 hours</li>
            <li>Sun · 12 PM – 2 AM</li>
            <li style={{ color: 'var(--eh-cyan)' }}>Free Wi-Fi & charging at every store</li>
          </ul>
        </div>
      </div>

      <div className="eh-footer__bottom">
        <span>© {new Date().getFullYear()} Extra Hours Café. All rights reserved.</span>
        <span>Made for the night shift.</span>
      </div>
    </div>
  </footer>
);

export default Footer;
