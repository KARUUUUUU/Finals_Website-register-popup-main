import React from 'react';

// Extra Hours mark: a minimalist neon clock reading 12:15 AM. The rim between
// the two hands (the quarter swept since midnight) is left open.
// Stroke colour comes from CSS (currentColor).
export const LOGO_OUTLINE = 'M58 32A26 26 0 1 1 35.39 6.22';

const Logo = ({ size = 40, className = '' }) => (
  <svg
    className={`eh-logo ${className}`}
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={LOGO_OUTLINE} strokeWidth="3" />
    {/* 6 and 9 o'clock ticks; the rim from 12 to 3 is open */}
    <path d="M32 53v-4M11 32h4" strokeWidth="3" opacity="0.7" />
    {/* hour hand a quarter of the way from 12 to 1 (7.5deg), minute hand on 3 */}
    <path className="eh-logo__hour" d="M32 32L33.7 19.1" strokeWidth="5" />
    <path className="eh-logo__minute" d="M32 32H52" strokeWidth="2.5" />
    <circle cx="32" cy="32" r="3.2" fill="currentColor" stroke="none" />
  </svg>
);

// Loading mark: the logo's minute hand sweeps round from the 3. On the first lap it
// wipes out every bit of rim and tick it passes; once it is back on the 3 the second
// lap draws them back in behind it, and so on. Timings live in theme.css (eh-loader-*).
// The rim path runs clockwise from the 3, and pathLength="1" lets CSS treat it as 0..1.
const LoaderMark = ({ size }) => (
  <svg
    className="eh-logo eh-loader__mark"
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path className="eh-loader__rim" d={LOGO_OUTLINE} pathLength="1" strokeWidth="3" />
    <path className="eh-loader__tick eh-loader__tick--6" d="M32 53v-4" strokeWidth="3" />
    <path className="eh-loader__tick eh-loader__tick--9" d="M11 32h4" strokeWidth="3" />
    <path d="M32 32L33.7 19.1" strokeWidth="5" />
    <path className="eh-loader__hand" d="M32 32H52" strokeWidth="2.5" />
    <circle cx="32" cy="32" r="3.2" fill="currentColor" stroke="none" />
  </svg>
);

// <LogoLoader label="Loading merch" />: a centred block for a page or panel that is waiting.
// <LogoLoader inline label="Placing order…" />: a small mark plus text, for inside buttons.
export const LogoLoader = ({ label = 'Loading', inline = false, size, className = '' }) => (
  <span
    className={`eh-loader ${inline ? 'eh-loader--inline' : 'eh-loader--block'} ${className}`}
    role="status"
    aria-live="polite"
  >
    <LoaderMark size={size || (inline ? 20 : 72)} />
    {label && <span className="eh-loader__label">{label}</span>}
  </span>
);

export default Logo;
