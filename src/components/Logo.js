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

export default Logo;
