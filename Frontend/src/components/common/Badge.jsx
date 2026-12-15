// =========================================================
// COMPONENT: Badge
// Demonstrates: Reusable UI, Component Composition, Props,
// Conditional Rendering (variants, icons)
// =========================================================

import React from 'react';

export default function Badge({ children, variant = 'glass', isLive = false, className = '' }) {
  if (isLive) {
    return (
      <span className={`live-tag ${className}`} role="status">
        Live Now
      </span>
    );
  }

  const variantClass = variant === 'accent' ? 'badge-accent' : 'cat-tag';

  return (
    <span className={`${variantClass} ${className}`}>
      {children}
    </span>
  );
}
