import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { FiShoppingBag, FiUser, FiMenu, FiX, FiChevronDown } from 'react-icons/fi';
import { useShop } from '../context/ShopContext';
import Logo from './Logo';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/beverages', label: 'Drinks' },
  { to: '/pastries', label: 'Pastries' },
  { to: '/merchandise', label: 'Merch' },
];
// Locations live behind the logo: the brand links to /about-us.

const CustomNavbar = () => {
  const { user, signOut, count, openCart, openLogin } = useShop();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus when the page changes or when clicking elsewhere.
  useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!accountOpen) return undefined;
    const onClick = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [accountOpen]);

  const solid = scrolled || menuOpen || location.pathname !== '/';

  return (
    <>
      <nav className={`eh-nav ${solid ? 'eh-nav--solid' : ''}`}>
        <div className="eh-nav__inner">
          <NavLink
            to="/about-us"
            className={({ isActive }) => `eh-brand eh-brand--nav${isActive ? ' is-active' : ''}`}
            aria-label="Extra Hours: our locations"
            title="Our locations"
          >
            <Logo size={38} />
            <span className="eh-brand__text">
              <span className="eh-brand__name">EXTRA<span>.</span>HOURS</span>
              <span className="eh-brand__tag">
                <span className="eh-brand__tag-main">Cyber Café · Japan</span>
                <span className="eh-brand__tag-alt">Find a café →</span>
              </span>
            </span>
          </NavLink>

          <div className={`eh-nav__links ${menuOpen ? 'eh-nav__links--open' : ''}`}>
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className="eh-nav__link">
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="eh-nav__actions">
            {user ? (
              <div className="eh-account" ref={accountRef}>
                <button className="eh-account__btn" onClick={() => setAccountOpen((o) => !o)} aria-expanded={accountOpen}>
                  <FiUser size={16} />
                  <span className="eh-account__name">{user.name}</span>
                  <FiChevronDown size={14} />
                </button>
                {accountOpen && (
                  <div className="eh-account__menu">
                    <button onClick={() => { setAccountOpen(false); signOut(); }}>Sign out</button>
                  </div>
                )}
              </div>
            ) : (
              <button className="eh-icon-btn" onClick={openLogin} aria-label="Sign in" title="Sign in">
                <FiUser size={18} />
              </button>
            )}

            <button className="eh-icon-btn" onClick={openCart} aria-label={`Open cart, ${count} items`} title="Cart">
              <FiShoppingBag size={18} />
              {count > 0 && <span key={count} className="eh-badge eh-badge--bump">{count > 99 ? '99+' : count}</span>}
            </button>

            <button
              className="eh-icon-btn eh-nav__toggle"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            >
              {menuOpen ? <FiX size={18} /> : <FiMenu size={18} />}
            </button>
          </div>
        </div>
      </nav>
    </>
  );
};

export default CustomNavbar;
