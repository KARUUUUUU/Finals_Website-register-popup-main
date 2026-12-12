import React, { useState } from 'react';

// Neon "EH" tile shown when a product photo can't be loaded.
const PLACEHOLDER = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#0d0d15"/>'
  + '<rect x="40" y="40" width="120" height="120" fill="none" stroke="#00fff6" stroke-opacity=".5" stroke-width="2"/>'
  + '<text x="100" y="115" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="40" fill="#ff0000">EH</text></svg>',
)}`;

const SafeImg = ({ src, alt = '', ...rest }) => {
  const [failed, setFailed] = useState(false);
  return <img src={failed || !src ? PLACEHOLDER : src} alt={alt} onError={() => setFailed(true)} {...rest} />;
};

export default SafeImg;
