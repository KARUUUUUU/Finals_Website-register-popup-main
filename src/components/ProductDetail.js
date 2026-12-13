import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { FiTruck, FiMapPin, FiRefreshCw, FiShoppingBag, FiZap, FiStar, FiArrowLeft } from 'react-icons/fi';
import { API_URL, formatPrice, FREE_DELIVERY_MIN } from '../api';
import { useShop } from '../context/ShopContext';
import { QtyStepper } from './CartParts';
import { LogoLoader } from './Logo';
import SafeImg from './SafeImg';
import { MerchCard, needsSize } from './ProductCard';
import '../css_files/ProductDetail.css';

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const DEFAULT_SIZE = 'M'; // preselected on sized products; visitors can change it
const COLORS = ['black', 'white'];

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem, openCart, buyNow } = useShop();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [status, setStatus] = useState('loading');
  const [selectedImage, setSelectedImage] = useState(0);
  const [size, setSize] = useState(DEFAULT_SIZE);
  const [color, setColor] = useState('black');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false); // waiting on the server to add to the cart
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(null);
  const [sizeError, setSizeError] = useState(false);

  useEffect(() => {
    setStatus('loading');
    setSelectedImage(0);
    setSize(DEFAULT_SIZE);
    setQuantity(1);
    window.scrollTo(0, 0);

    Promise.all([axios.get(`${API_URL}/api/product/${id}`), axios.get(`${API_URL}/api/products`)])
      .then(([one, all]) => {
        const current = one.data;
        setProduct(current);
        const others = all.data.filter((p) => p._id !== current._id);
        const sameType = others.filter((p) => p.type === current.type);
        setRelated([...sameType, ...others.filter((p) => p.type !== current.type)].slice(0, 4));
        setStatus('ready');
      })
      .catch((err) => setStatus(err.response?.status === 404 ? 'missing' : 'error'));
  }, [id]);

  if (status === 'loading') {
    return <div className="eh-page eh-pdp"><div className="eh-container"><LogoLoader label="Loading product" className="eh-pdp__loading" /></div></div>;
  }

  if (status !== 'ready') {
    return (
      <div className="eh-page eh-pdp">
        <div className="eh-container eh-empty">
          <h3>{status === 'missing' ? 'Product not found' : 'Can’t reach the store'}</h3>
          <p>{status === 'missing' ? 'This item may have sold out or moved.' : 'Make sure the backend server is running.'}</p>
          <Link to="/merchandise" className="eh-btn eh-btn--primary">Back to merch</Link>
        </div>
      </div>
    );
  }

  const images = product.images?.length ? product.images : [product.image];
  const hasSizes = needsSize(product);
  const hasColors = product.name === 'Retro Graphic Tee';

  // Back to wherever the visitor came from; straight to the merch page if they landed here directly
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/merchandise'));

  const add = async (thenGo) => {
    if (hasSizes && !size) {
      setSizeError(true);
      return;
    }
    const variant = [hasSizes ? size : null, hasColors ? color[0].toUpperCase() + color.slice(1) : null]
      .filter(Boolean).join(' · ');
    const line = {
      productId: product._id,
      name: product.name,
      price: product.price,
      image: images[0],
      size: variant || null,
    };
    // Buy now skips the cart and checks out this item alone
    if (thenGo) return buyNow(line, quantity);
    setAdding(true);
    const ok = await addItem(line, quantity);
    setAdding(false);
    if (ok) openCart();
  };

  return (
    <div className="eh-page eh-pdp">
      <div className="eh-container">
        <div className="eh-pdp__top">
        <button type="button" className="eh-back" onClick={goBack}><FiArrowLeft size={16} /> Back</button>
        <nav className="eh-crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link><span>/</span>
          <Link to="/merchandise">Merch</Link><span>/</span>
          <span aria-current="page">{product.name}</span>
        </nav>
        </div>

        <div className="eh-pdp__grid">
          <div className="eh-pdp__gallery">
            <div className="eh-pdp__frame">
              <SafeImg key={images[selectedImage]} src={images[selectedImage]} alt={product.name} />
            </div>
            {images.length > 1 && (
              <div className="eh-pdp__thumbs">
                {images.map((img, i) => (
                  <button
                    key={img}
                    className={`eh-pdp__thumb ${i === selectedImage ? 'eh-pdp__thumb--active' : ''}`}
                    onClick={() => setSelectedImage(i)}
                    aria-label={`Show image ${i + 1}`}
                  >
                    <SafeImg src={img} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="eh-pdp__info">
            <div className="eh-pdp__meta">
              {product.type && <span className="eh-kicker">{product.type}</span>}
              {product.featured && <span className="eh-card__featured eh-pdp__featured"><FiStar size={11} /> Featured</span>}
              {product.brand && <span className="eh-pdp__brand">by {product.brand}</span>}
            </div>
            <h1 className="eh-pdp__name">{product.name}</h1>

            <div className="eh-pdp__rating" onMouseLeave={() => setHover(null)}>
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  className={`eh-star ${value <= (hover || rating) ? 'eh-star--on' : ''}`}
                  onClick={() => setRating(value)}
                  onMouseEnter={() => setHover(value)}
                  aria-label={`Rate ${value} star${value > 1 ? 's' : ''}`}
                >★</button>
              ))}
              <span>{rating ? `You rated this ${rating}/5` : 'Rate this item'}</span>
            </div>

            <div className="eh-pdp__price">{formatPrice(product.price)}</div>
            <p className="eh-pdp__desc">{product.description}</p>

            {hasSizes && (
              <div className="eh-option">
                <div className="eh-option__label">
                  Size {size && <strong>{size}</strong>}
                  {sizeError && !size && <em>Please choose a size</em>}
                </div>
                <div className="eh-option__row">
                  {SIZES.map((s) => (
                    <button
                      key={s}
                      className={`eh-size ${size === s ? 'eh-size--active' : ''}`}
                      onClick={() => { setSize(s); setSizeError(false); }}
                    >{s}</button>
                  ))}
                </div>
              </div>
            )}

            {hasColors && (
              <div className="eh-option">
                <div className="eh-option__label">Colour <strong>{color}</strong></div>
                <div className="eh-option__row">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      className={`eh-swatch ${color === c ? 'eh-swatch--active' : ''}`}
                      style={{ background: c }}
                      onClick={() => setColor(c)}
                      aria-label={c}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="eh-option">
              <div className="eh-option__label">Quantity</div>
              <div className="eh-pdp__qty">
                <QtyStepper value={quantity} onChange={setQuantity} large />
                <div className="eh-pdp__total">
                  <span>Total</span>
                  <strong className="eh-price">{formatPrice(product.price * quantity)}</strong>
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
              <li><FiTruck /><span><strong>Free delivery</strong>On orders over {formatPrice(FREE_DELIVERY_MIN)}</span></li>
              <li><FiMapPin /><span><strong>Free pickup</strong>Tokyo, Kyoto, Osaka & Sapporo</span></li>
              <li><FiRefreshCw /><span><strong>7-day exchange</strong>On unopened merch</span></li>
            </ul>
          </div>
        </div>

        {related.length > 0 && (
          <section className="eh-section">
            <div className="eh-section-head">
              <div>
                <span className="eh-kicker">Complete the look</span>
                <h2 className="eh-title">You may also like</h2>
              </div>
            </div>
            <div className="eh-grid eh-grid--4">{related.map((p) => <MerchCard key={p._id} product={p} />)}</div>
          </section>
        )}
      </div>
    </div>
  );
}

export default ProductDetail;
