import React, { useMemo, useState } from 'react';
import { FiSearch } from 'react-icons/fi';
import pastries from '../data/pastries';
import { PastryCard } from './ProductCard';
import FilterMenu from './FilterMenu';
import '../css_files/Merchandise.css';
import '../css_files/Pastries.css';

const SORTS = {
  featured: { label: 'Featured', fn: (a, b) => (b.featured === true) - (a.featured === true) || pastries.indexOf(a) - pastries.indexOf(b) },
  'price-asc': { label: 'Price: low to high', fn: (a, b) => a.price - b.price },
  'price-desc': { label: 'Price: high to low', fn: (a, b) => b.price - a.price },
  name: { label: 'Name: A–Z', fn: (a, b) => a.name.localeCompare(b.name) },
};

const Pastries = () => {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('featured');

  const categories = useMemo(() => ['All', ...new Set(pastries.map((p) => p.category))], []);
  const counts = useMemo(() => {
    const c = { All: pastries.length };
    pastries.forEach((p) => { c[p.category] = (c[p.category] || 0) + 1; });
    return c;
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pastries
      .filter((p) => category === 'All' || p.category === category)
      .filter((p) => !q || `${p.name} ${p.description} ${p.category}`.toLowerCase().includes(q))
      .sort(SORTS[sort].fn);
  }, [category, query, sort]);

  return (
    <div className="eh-page eh-shop eh-pastries">
      <div className="eh-container">
        <header className="eh-shop__head">
          <span className="eh-kicker">Baked fresh every night</span>
          <h1 className="eh-title">Pastries</h1>
          <p className="eh-subtitle">Melon pan, croissants, donuts and more, out of the oven at dusk and gone by sunrise. Grab one with your drink.</p>
        </header>

        <div className="eh-shop__toolbar">
          <FilterMenu categories={categories} counts={counts} value={category} onChange={setCategory} allLabel="All pastries" />
          <div className="eh-shop__controls">
            <label className="eh-search">
              <FiSearch size={16} />
              <input type="search" placeholder="Search pastries" value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>
            <select className="eh-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort pastries">
              {Object.entries(SORTS).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </div>
        </div>

        <p className="eh-shop__count">{visible.length} {visible.length === 1 ? 'pastry' : 'pastries'}</p>

        {visible.length === 0 ? (
          <div className="eh-empty">
            <h3>No matches</h3>
            <p>Nothing matches “{query}”{category !== 'All' ? ` in ${category}` : ''}.</p>
            <button className="eh-btn eh-btn--ghost" onClick={() => { setQuery(''); setCategory('All'); }}>Clear filters</button>
          </div>
        ) : (
          <div className="eh-grid">{visible.map((p) => <PastryCard key={p.id} pastry={p} />)}</div>
        )}
      </div>
    </div>
  );
};

export default Pastries;
