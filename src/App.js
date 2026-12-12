import React, { useEffect, useState } from 'react';
import './css_files/App.css';
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { ShopProvider } from './context/ShopContext';
import CustomNavbar from './components/Navbar';
import CartDrawer from './components/CartDrawer';
import QuickAdd from './components/QuickAdd';
import Footer from './components/Footer';
import Home from './components/Home';
import AboutUs from './components/AboutUs';
import Beverages from './components/Beverages';
import Merchandise from './components/Merchandise';
import ProductDetail from './components/ProductDetail';
import DrinkDetail from './components/DrinkDetail';
import Pastries from './components/Pastries';
import PastryDetail from './components/PastryDetail';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import AuthPage from './components/AuthPage';
// Loaded last so the shared shop styles win over the older page stylesheets.
import './css_files/theme.css';

const App = () => {
  const location = useLocation();
  const [glitch, setGlitch] = useState(false);

  const handleEnterCafeClick = () => {
    setGlitch(true);
    setTimeout(() => setGlitch(false), 500);
  };

  // Start each new page at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className={`app ${glitch ? 'glitch' : ''}`}>
      <CustomNavbar />
      <CartDrawer />
      <QuickAdd />
      <main className="centered-container">
        <Routes location={location}>
          <Route path="/" element={<Home onEnterCafeClick={handleEnterCafeClick} />} />
          <Route path="/about-us" element={<AboutUs />} />
          <Route path="/beverages" element={<Beverages />} />
          <Route path="/beverages/:id" element={<DrinkDetail />} />
          <Route path="/pastries" element={<Pastries />} />
          <Route path="/pastries/:id" element={<PastryDetail />} />
          <Route path="/merchandise" element={<Merchandise />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/signin" element={<AuthPage />} />
          <Route path="/signup" element={<AuthPage />} />
        </Routes>
      </main>
      <Footer />
      <ToastContainer position="top-right" autoClose={2200} theme="dark" newestOnTop />
    </div>
  );
};

const WrappedApp = () => (
  <Router>
    <ShopProvider>
      <App />
    </ShopProvider>
  </Router>
);

export default WrappedApp;
