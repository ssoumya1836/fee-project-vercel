import React, { useState, useEffect } from 'react';
import { useDomScrollProgress } from '../../hooks/useDomScrollProgress';

/**
 * DomInspectorBar Component
 * Demonstrates:
 * 1. Direct DOM Manipulation APIs:
 *    - Reading scroll position & updating top progress bar
 *    - window.scrollTo({ top: 0, behavior: 'smooth' })
 *    - navigator.clipboard.writeText
 *    - document.documentElement.classList toggle
 *    - document.documentElement.requestFullscreen()
 * 2. Responsive UI with collapse / expand state
 * 3. Screen-friendly formatting
 */
export function DomInspectorBar() {
  const scrollPercent = useDomScrollProgress();
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const updateSize = () => {
      // Direct DOM window reading
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // DOM API: Smooth Scroll to Top
  const handleScrollTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // DOM API: Clipboard
  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.warn('Clipboard write failed:', err);
    }
  };

  // DOM API: Fullscreen Toggle
  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  return (
    <>
      {/* Top Fixed Reading Progress Indicator (Manipulated via DOM Scroll) */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: `${scrollPercent}%`,
          height: 3,
          background: 'linear-gradient(90deg, var(--accent) 0%, var(--accent-2) 100%)',
          zIndex: 9999,
          transition: 'width 0.1s linear',
          boxShadow: '0 0 10px rgba(232, 90, 44, 0.7)'
        }}
        aria-hidden="true"
      />

      {/* Floating Bottom DOM Utility Toolbar */}
      <div
        id="dom-demo"
        style={{
          position: 'fixed',
          bottom: 20,
          right: 20,
          zIndex: 90,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 8
        }}
      >
        {isExpanded && (
          <div
            style={{
              background: 'rgba(15, 16, 22, 0.95)',
              border: '1px solid var(--border)',
              borderRadius: 12,
              padding: '12px 16px',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              boxShadow: '0 8px 30px rgba(0, 0, 0, 0.5)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              minWidth: 220
            }}
          >
            <div
              style={{
                fontSize: 11,
                fontFamily: 'var(--font-mono)',
                color: 'var(--accent)',
                letterSpacing: 1,
                textTransform: 'uppercase'
              }}
            >
              ⚡ DOM Runtime Metrics
            </div>

            <div style={{ fontSize: 12, color: 'var(--muted)' }}>
              Viewport: <span style={{ color: '#fff' }}>{viewport.width} × {viewport.height}px</span>
            </div>

            <div style={{ fontSize: 12, color: 'var(--muted)' }}>
              Scroll Depth: <span style={{ color: '#fff' }}>{Math.round(scrollPercent)}%</span>
            </div>

            <div
              style={{
                display: 'flex',
                gap: 6,
                paddingTop: 8,
                borderTop: '1px solid var(--border)'
              }}
            >
              <button
                onClick={handleCopyUrl}
                className="btn btn-sm btn-outline"
                style={{ flex: 1, padding: '6px 8px', fontSize: 11 }}
                title="Copy current page URL to clipboard via DOM API"
              >
                {copied ? '✓ Copied' : '📋 Copy URL'}
              </button>

              <button
                onClick={handleToggleFullscreen}
                className="btn btn-sm btn-outline"
                style={{ padding: '6px 10px', fontSize: 11 }}
                title="Toggle Fullscreen Mode via DOM API"
              >
                ⛶
              </button>

              <button
                onClick={handleScrollTop}
                className="btn btn-sm btn-primary"
                style={{ padding: '6px 10px', fontSize: 11 }}
                title="Smooth Scroll to Top via DOM API"
              >
                ↑
              </button>
            </div>
          </div>
        )}

        {/* Toggle Pill Button */}
        <button
          onClick={() => setIsExpanded((prev) => !prev)}
          style={{
            background: 'var(--card)',
            border: '1px solid var(--border)',
            borderRadius: 24,
            padding: '8px 14px',
            color: '#fff',
            fontSize: 12,
            fontFamily: 'var(--font-mono)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)'
          }}
          aria-label="Toggle DOM inspector tools"
        >
          <span style={{ color: 'var(--accent)' }}>⚡</span>
          <span>DOM Tools</span>
          <span style={{ fontSize: 10, color: 'var(--muted)' }}>
            {Math.round(scrollPercent)}%
          </span>
        </button>
      </div>
    </>
  );
}

export default DomInspectorBar;
