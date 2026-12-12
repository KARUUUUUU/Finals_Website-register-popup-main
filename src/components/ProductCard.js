import React from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiArrowRight, FiZap, FiStar } from 'react-icons/fi';
import { useShop } from '../context/ShopContext';
import { formatPrice, productImage } from '../api';
import SafeImg from './SafeImg';

// Whole word only, so "Stainless Steel" doesn't count as a tee.
export const needsSize = (product) => /\btees?\b/i.test(`${product?.type || ''} ${product?.name || ''}`);

// One card per menu (merch, drinks, pastries). Each links to its product page; "Add" opens the quantity popup.
export const MerchCard = ({ product }) => {
  const { openQuickAdd } = useShop();
  const image = productImage(product);
  const to = `/product/${product._id}`;
  const line = { productId: product._id, name: product.name, price: product.price, image };

  return (
    <article className="eh-card">
      <Link to={to} className="eh-card__media">
        <SafeImg key={image} src={image} alt={product.name} loading="lazy" />
        {product.featured && <span className="eh-card__featured"><FiStar size={11} /> Featured</span>}
      </Link>
      <div className="eh-card__body">
        <Link to={to} className="eh-card__name">{product.name}</Link>
        {product.type && <span className="eh-card__tag">{product.type}</span>}
        <div className="eh-card__foot">
          <span className="eh-price">{formatPrice(product.price)}</span>
          <div className="eh-card__actions">
            {needsSize(product) ? (
              // Tees need a size first, so both buttons go to the product page
              <>
                <Link to={to} className="eh-add">Size <FiArrowRight size={13} /></Link>
                <Link to={to} className="eh-add eh-add--buy">Buy now</Link>
              </>
            ) : (
              <>
                <button className="eh-add" onClick={() => openQuickAdd(line)} aria-label={`Add ${product.name} to cart`}>
                  <FiPlus size={14} /> Add
                </button>
                <button className="eh-add eh-add--buy" onClick={() => openQuickAdd(line, 'buy')} aria-label={`Buy ${product.name} now`}>
                  <FiZap size={13} /> Buy now
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export const DrinkCard = ({ drink }) => {
  const { openQuickAdd } = useShop();
  const line = { productId: drink.id, name: drink.name, price: drink.price, image: drink.canImage };
  return (
    <article className="eh-card">
      <Link to={`/beverages/${drink.id}`} className="eh-card__media eh-card__media--drink">
        <img src={drink.canImage} alt={drink.name} loading="lazy" />
      </Link>
      <div className="eh-card__body">
        <Link to={`/beverages/${drink.id}`} className="eh-card__name">{drink.name}</Link>
        <span className="eh-card__tag">{drink.flavor}</span>
        <div className="eh-card__foot">
          <span className="eh-price">{formatPrice(drink.price)}</span>
          <div className="eh-card__actions">
            <button className="eh-add" onClick={() => openQuickAdd(line)} aria-label={`Add ${drink.name} to cart`}>
              <FiPlus size={14} /> Add
            </button>
            <button className="eh-add eh-add--buy" onClick={() => openQuickAdd(line, 'buy')} aria-label={`Buy ${drink.name} now`}>
              <FiZap size={13} /> Buy now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export const PastryCard = ({ pastry }) => {
  const { openQuickAdd } = useShop();
  const to = `/pastries/${pastry.id}`;
  const line = { productId: pastry.id, name: pastry.name, price: pastry.price, image: pastry.image };
  return (
    <article className="eh-card" style={{ '--accent': pastry.color }}>
      <Link to={to} className="eh-card__media eh-card__media--pastry">
        <img src={pastry.image} alt={pastry.name} loading="lazy" />
        {pastry.featured && <span className="eh-card__featured"><FiStar size={11} /> Featured</span>}
      </Link>
      <div className="eh-card__body">
        <Link to={to} className="eh-card__name">{pastry.name}</Link>
        <span className="eh-card__tag">{pastry.category}</span>
        <div className="eh-card__foot">
          <span className="eh-price">{formatPrice(pastry.price)}</span>
          <div className="eh-card__actions">
            <button className="eh-add" onClick={() => openQuickAdd(line)} aria-label={`Add ${pastry.name} to cart`}>
              <FiPlus size={14} /> Add
            </button>
            <button className="eh-add eh-add--buy" onClick={() => openQuickAdd(line, 'buy')} aria-label={`Buy ${pastry.name} now`}>
              <FiZap size={13} /> Buy now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
