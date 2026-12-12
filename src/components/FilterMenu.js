import React, { useEffect, useRef, useState } from 'react';
import { FiFilter, FiChevronDown, FiCheck, FiX } from 'react-icons/fi';
import '../css_files/Merchandise.css';

// One "Filter" button that opens a small menu of categories (with how many products each has)
const FilterMenu = ({ categories, counts, value, onChange, allLabel = 'All products' }) => {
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
                <span className="eh-filter__label">{c === 'All' ? allLabel : c}</span>
                <span className="eh-filter__count">{counts[c] || 0}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default FilterMenu;
