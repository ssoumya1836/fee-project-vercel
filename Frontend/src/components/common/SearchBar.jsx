// =========================================================
// COMPONENT: SearchBar
// Demonstrates: Controlled input, Handling events,
// React useRef (programmatic .focus() & keyboard shortcut listener)
// =========================================================

import React, { useRef, useEffect } from 'react';

export default function SearchBar({ value, onChange, placeholder = "Search events...", onClear }) {
  const inputRef = useRef(null);

  // Focus input when user presses '/' key anywhere on page
  useEffect(() => {
    const handleGlobalKey = (e) => {
      if (e.key === '/' && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  return (
    <div className="search-wrapper">
      <span className="search-icon" aria-hidden="true">🔍</span>
      <input
        ref={inputRef}
        type="search"
        className="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search"
      />
      {value ? (
        <button 
          className="search-clear"
          onClick={() => {
            onClear ? onClear() : onChange('');
            inputRef.current?.focus();
          }}
          aria-label="Clear search input"
        >
          Clear
        </button>
      ) : (
        <span 
          className="search-clear" 
          style={{ cursor: 'pointer' }}
          onClick={() => inputRef.current?.focus()}
          title="Press '/' to search quickly"
        >
          Press /
        </span>
      )}
    </div>
  );
}
