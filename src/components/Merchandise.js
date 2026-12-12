import React, { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { FiSearch, FiFilter, FiChevronDown, FiCheck, FiX } from 'react-icons/fi';
import { API_URL } from '../api';
import { MerchCard } from './ProductCard';
import '../css_files/Merchandise.css';

const SORTS = {
  // Featured items first, then catalogue order
  featured: { label: 'Featured', fn: (a, b) => (b.featured === true) - (a.featured === true) || Number(a._id) - Number(b._id) },
  'price-asc': { label: 'Price: low to high', fn: (a, b) => a.price - b.price },
  'price-desc': { label: 'Price: high to low', fn: (a, b) => b.price - a.price },
  name: { label: 'Name: A–Z', fn: (a, b) => a.name.localeCompare(b.name) },
};

// One "Filter" button that opens a small menu of categories (with how many products each has)
const FilterMenu = ({ categories, counts, value, onChange }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on a click outside the menu or on Esc
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const active = value !== 'All';
  return (
    <div className="eh-filter" ref={ref}>
      <button
        type="button"
        className={`eh-filter__btn${active ? ' is-active' : ''}${open ? ' is-open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <FiFilter size={15} />
        <span>Filter</span>
        {active && <span className="eh-filter__value">· {value}</span>}
        <FiChevronDown size={15} className="eh-filter__chev" />
      </button>
      {active && (
        <button type="button" className="eh-filter__clear" onClick={() => onChange('All')} aria-label="Clear filter">
          <FiX size={14} />
        </button>
      )}
      {open && (
        <ul className="eh-filter__menu" role="listbox" aria-label="Category">
          <li className="eh-filter__heading">Category</li>
          {categories.map((c) => (
            <li key={c}>
              <button
                type="button"
                role="option"
                aria-selected={value === c}
                className={`eh-filter__opt${value === c ? ' is-selected' : ''}`}
                onClick={() => { onChange(c); setOpen(false); }}
              >
                <span className="eh-filter__tick">{value === c && <FiCheck size={14} />}</span>
                <span className="eh-filter__label">{c === 'All' ? 'All products' : c}</span>
                <span className="eh-filter__count">{counts[c] || 0}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const Merchandise = () => {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('featured');

  useEffect(() => {
    axios.get(`${API_URL}/api/products`)
      .then(({ data }) => { setProducts(data); setStatus('ready'); })
      .catch(() => setStatus('error'));
  }, []);

  const categories = useMemo(() => ['All', ...new Set(products.map((p) => p.type).filter(Boolean))], [products]);
  const counts = useMemo(() => {
    const c = { All: products.length };
    products.forEach((p) => { if (p.type) c[p.type] = (c[p.type] || 0) + 1; });
    return c;
  }, [products]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => category === 'All' || p.type === category)
      .filter((p) => !q || `${p.name} ${p.description} ${p.type}`.toLowerCase().includes(q))
      .sort(SORTS[sort].fn);
  }, [products, category, query, sort]);

  return (
    <div className="eh-page eh-shop">
      <div className="eh-container">
        <header className="eh-shop__head">
          <span className="eh-kicker">Official store</span>
          <h1 className="eh-title">Merchandise</h1>
          <p className="eh-subtitle">Gear up for the night shift — mugs, tumblers, tees and totes, designed in-house.</p>
        </header>

        <div className="eh-shop__toolbar">
          <FilterMenu categories={categories} counts={counts} value={category} onChange={setCategory} />
          <div className="eh-shop__controls">
            <label className="eh-search">
              <FiSearch size={16} />
              <input type="search" placeholder="Search merch" value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>
            <select className="eh-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
              {Object.entries(SORTS).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </div>
        </div>

        {status === 'ready' && (
          <p className="eh-shop__count">{visible.length} {visible.length === 1 ? 'product' : 'products'}</p>
        )}

        {status === 'loading' && (
          <div className="eh-grid">{Array.from({ length: 8 }, (_, i) => <div key={i} className="eh-skeleton" />)}</div>
        )}

        {status === 'error' && (
          <div className="eh-empty"><h3>Can’t reach the store</h3><p>The server isn’t responding. Make sure the backend is running.</p></div>
        )}

        {status === 'ready' && visible.length === 0 && (
          <div className="eh-empty">
            <h3>No matches</h3>
            <p>Nothing matches “{query}”{category !== 'All' ? ` in ${category}` : ''}.</p>
            <button className="eh-btn eh-btn--ghost" onClick={() => { setQuery(''); setCategory('All'); }}>Clear filters</button>
          </div>
        )}

        {status === 'ready' && visible.length > 0 && (
          <div className="eh-grid">{visible.map((p) => <MerchCard key={p._id} product={p} />)}</div>
        )}
      </div>
    </div>
  );
};

export default Merchandise;
