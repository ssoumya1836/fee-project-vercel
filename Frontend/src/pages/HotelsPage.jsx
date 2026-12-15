

import React, { useState, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import useData from '../hooks/useData';
import HotelCard from '../components/hotels/HotelCard';
import HotelBookingModal from '../components/hotels/HotelBookingModal';
import { useSavedEvents } from '../context/SavedEventsContext';

export default function HotelsPage() {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || searchParams.get('city') || '';

  const { data: hotels, loading, error } = useData('/api/hotels');
  const { hotelFavorites } = useSavedEvents();

  const [search, setSearch] = useState(initialSearch);
  const [maxPrice, setMaxPrice] = useState(5000);
  const [sort, setSort] = useState('default');
  const [type, setType] = useState('all');
  const [activeBookingHotel, setActiveBookingHotel] = useState(null);

  // Memoized filter and sort computation
  const filteredHotels = useMemo(() => {
    if (!hotels) return [];

    let result = hotels.filter((hotel) => {
      const q = search.toLowerCase().trim();
      const matchesSearch = !q ||
        hotel.name.toLowerCase().includes(q) ||
        hotel.location.toLowerCase().includes(q);

      const matchesPrice = hotel.price <= maxPrice;
      const matchesType = type === 'all' || hotel.type === type;

      return matchesSearch && matchesPrice && matchesType;
    });

    if (sort === 'low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === 'high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [hotels, search, maxPrice, sort, type]);

  const resetFilters = useCallback(() => {
    setSearch('');
    setMaxPrice(5000);
    setSort('default');
    setType('all');
  }, []);

  return (
    <div id="main-content">
      {/* HERO SECTION */}
      <header className="page-head">
        <div className="eyebrow">03 — NEXUS STAYS</div>
        <h1>Find Your <em>Perfect Stay.</em></h1>
        <p>Curated luxury, premium, and boutique hotels near top NEXUS concert venues and partner universities.</p>
      </header>

      {/* CONTROLS BAR (Box Model, Flexbox, Responsive Grid) */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div style={{
          background: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: 14,
          padding: '24px',
          marginBottom: 36,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 20,
          alignItems: 'end'
        }}>
          {/* Search Box */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="hotel-search" style={{ color: '#e5e0ed', fontWeight: 600, fontSize: '13px', marginBottom: '8px', display: 'block' }}>
              Search City or Hotel
            </label>
            <input
              id="hotel-search"
              type="search"
              className="input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="e.g. Chandigarh, Delhi, Vivanta..."
              style={{
                backgroundColor: '#17151f',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                height: 44,
                width: '100%'
              }}
            />
          </div>

          {/* Hotel Type Select */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="hotel-type" style={{ color: '#e5e0ed', fontWeight: 600, fontSize: '13px', marginBottom: '8px', display: 'block' }}>
              Property Category
            </label>
            <select
              id="hotel-type"
              className="input"
              value={type}
              onChange={(e) => setType(e.target.value)}
              style={{
                backgroundColor: '#17151f',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                height: 44,
                width: '100%'
              }}
            >
              <option value="all">All Properties</option>
              <option value="Luxury">Luxury (5-Star)</option>
              <option value="Premium">Premium</option>
              <option value="Business">Business</option>
              <option value="Budget">Budget Friendly</option>
            </select>
          </div>

          {/* Price Range Slider */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <label htmlFor="price-slider" style={{ color: '#e5e0ed', fontWeight: 600, fontSize: '13px', marginBottom: 0, display: 'block' }}>
                Budget Cap
              </label>
              <span style={{ fontSize: 13, fontFamily: 'var(--font-mono)', color: 'var(--accent)', fontWeight: 600 }}>
                Up to ₹{maxPrice.toLocaleString()}
              </span>
            </div>
            <input
              id="price-slider"
              type="range"
              min="2000"
              max="5000"
              step="200"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent)', cursor: 'pointer', height: 24 }}
            />
          </div>

          {/* Sorting */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="hotel-sort" style={{ color: '#e5e0ed', fontWeight: 600, fontSize: '13px', marginBottom: '8px', display: 'block' }}>
              Sort Order
            </label>
            <select
              id="hotel-sort"
              className="input"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              style={{
                backgroundColor: '#17151f',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                height: 44,
                width: '100%'
              }}
            >
              <option value="default">Featured / Recommended</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
              <option value="rating">Top Rated (Stars)</option>
            </select>
          </div>

          {/* Reset Filters */}
          <button
            type="button"
            className="btn btn-outline"
            onClick={resetFilters}
            style={{ height: 44, justifyContent: 'center' }}
          >
            Reset Filters
          </button>
        </div>

        {/* RESULTS HEADER */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <span className="count" style={{ fontSize: 13, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
              Showing {filteredHotels.length} verified stays
            </span>
          </div>
          {hotelFavorites.length > 0 && (
            <div style={{ fontSize: 13, color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
              ♥ {hotelFavorites.length} Stays in your wishlist
            </div>
          )}
        </div>

        {/* LOADING & ERROR STATES */}
        {loading && (
          <div style={{ padding: '80px 20px', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>⏳</div>
            <p>Loading curated accommodations...</p>
          </div>
        )}

        {error && (
          <div className="alert-box error" style={{ margin: '40px 0' }}>
            ⚠️ Error loading hotels: {error}
          </div>
        )}

        {/* HOTELS GRID */}
        {!loading && !error && (
          <div className="hotels-grid" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: 24
          }}>
            {filteredHotels.map((hotel) => (
              <HotelCard
                key={hotel.id}
                hotel={hotel}
                onQuickBook={(h) => setActiveBookingHotel(h)}
              />
            ))}
          </div>
        )}

        {/* ZERO RESULTS FALLBACK */}
        {!loading && !error && filteredHotels.length === 0 && (
          <div className="no-results" style={{ padding: '80px 20px', textAlign: 'center' }}>
            <div style={{ fontSize: 44, marginBottom: 16 }}>🏨</div>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 28, color: '#fff', marginBottom: 12 }}>
              No stays matching your criteria
            </h3>
            <p style={{ color: 'var(--muted)', fontSize: 15, marginBottom: 24 }}>
              Try broadening your budget cap, clearing your search query, or selecting all property types.
            </p>
            <button className="btn btn-primary" onClick={resetFilters}>
              Clear All Filters
            </button>
          </div>
        )}
      </section>

      {/* BOOKING MODAL */}
      <HotelBookingModal
        hotel={activeBookingHotel}
        isOpen={Boolean(activeBookingHotel)}
        onClose={() => setActiveBookingHotel(null)}
      />
    </div>
  );
}
