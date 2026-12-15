

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { useSavedEvents } from '../context/SavedEventsContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function HotelDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { bookHotel, isHotelFavorite, toggleHotelFavorite, allEvents } = useSavedEvents();

  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Controlled booking form state
  const [guestName, setGuestName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [guests, setGuests] = useState(1);
  const [roomType, setRoomType] = useState('Deluxe Suite');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [validationError, setValidationError] = useState('');

  const nameInputRef = useRef(null);

  // Fetch hotel data by ID
  useEffect(() => {
    async function loadHotel() {
      try {
        setLoading(true);
        setError(null);
        let found = null;
        try {
          found = await api.getHotelById(id);
        } catch {
          const res = await fetch('/data/hotels.json');
          if (!res.ok) throw new Error('Failed to load hotel catalog');
          const list = await res.json();
          found = list.find(item => String(item.id) === String(id));
        }
        if (!found) throw new Error(`Hotel with ID "${id}" was not found in our directory.`);
        setHotel(found);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadHotel();
  }, [id]);

  // Set default dates & focus input
  useEffect(() => {
    if (hotel) {
      if (user) {
        setGuestName(user.name || '');
        setEmail(user.email || '');
      }
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const checkoutDay = new Date();
      checkoutDay.setDate(checkoutDay.getDate() + 3);

      setCheckIn(tomorrow.toISOString().split('T')[0]);
      setCheckOut(checkoutDay.toISOString().split('T')[0]);

      setTimeout(() => {
        nameInputRef.current?.focus();
      }, 100);
    }
  }, [hotel, user]);

  // Find nearby NEXUS events in the same city!
  const nearbyEvents = useMemo(() => {
    if (!hotel) return [];
    const city = hotel.location.toLowerCase();
    return allEvents.filter(ev => {
      if (ev.city && ev.city.toLowerCase().includes(city)) return true;
      if (city.includes('chandigarh') && ev.locationType === 'on-campus') return true;
      return false;
    }).slice(0, 3);
  }, [hotel]);

  // Night calculation
  const calculateNights = () => {
    if (!checkIn || !checkOut) return 1;
    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    const diff = Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  };

  const nights = calculateNights();
  const baseRate = hotel ? hotel.price : 3500;
  const roomMultiplier = roomType === 'Executive Suite' ? 1.4 : roomType === 'Presidential Suite' ? 2.0 : 1.0;
  const totalPrice = Math.round(baseRate * nights * roomMultiplier);

  const handleBooking = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!guestName.trim()) {
      setValidationError('Please specify primary guest name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setValidationError('Please enter a valid confirmation email.');
      return;
    }
    if (!checkIn || !checkOut) {
      setValidationError('Please specify both Check-in and Check-out dates.');
      return;
    }
    if (new Date(checkOut) <= new Date(checkIn)) {
      setValidationError('Check-out date must be strictly after the check-in date.');
      return;
    }

    try {
      await bookHotel({
        hotelId: hotel.id,
        hotelName: hotel.name,
        location: hotel.location,
        guestName,
        email,
        phone,
        guests,
        roomType,
        checkIn,
        checkOut,
        nights,
        totalPrice
      });

      setBookingSuccess(true);

      try {
        confetti({
          particleCount: 90,
          spread: 80,
          origin: { y: 0.6 }
        });
      } catch {
        // safe fallback
      }
    } catch (err) {
      setValidationError(err.message || 'Booking failed.');
    }
  };

  if (loading) {
    return (
      <div id="main-content" style={{ padding: '120px 20px', textAlign: 'center', color: 'var(--muted)' }}>
        <div style={{ fontSize: 44, marginBottom: 16 }}>⏳</div>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 32, color: '#fff' }}>Loading Hotel Details...</h2>
      </div>
    );
  }

  if (error || !hotel) {
    return (
      <div id="main-content" style={{ padding: '120px 20px', textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 36, color: '#fff', marginBottom: 12 }}>
          Hotel Not Found
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: 15, marginBottom: 24 }}>
          {error || `Unable to load property details for ID ${id}.`}
        </p>
        <Link to="/hotels" className="btn btn-primary">
          ← Back to All Stays
        </Link>
      </div>
    );
  }

  const favorite = isHotelFavorite(hotel.id);

  return (
    <div id="main-content">
      {/* BREADCRUMB */}
      <div style={{
        maxWidth: 1400,
        margin: '0 auto',
        padding: '24px 60px 0',
        fontFamily: 'var(--font-mono)',
        fontSize: 11,
        color: 'var(--muted)',
        textTransform: 'uppercase',
        letterSpacing: 1
      }}>
        <Link to="/" style={{ color: 'var(--muted)' }}>Home</Link>
        <span style={{ margin: '0 8px' }}>/</span>
        <Link to="/hotels" style={{ color: 'var(--muted)' }}>Hotels & Stays</Link>
        <span style={{ margin: '0 8px' }}>/</span>
        <span style={{ color: 'var(--accent)' }}>{hotel.name}</span>
      </div>

      {/* HEADER */}
      <header className="page-head" style={{ paddingBottom: 24 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 16 }}>
          <span className="eyebrow" style={{ marginBottom: 0 }}>{hotel.type} PARTNER PROPERTY</span>
          <span className="badge badge-accent">★ {hotel.rating} Rating</span>
        </div>
        <h1>{hotel.name}</h1>
        <p style={{ fontSize: 16, color: 'var(--muted)', marginTop: 8 }}>
          📍 {hotel.location} · Seamlessly connected with NEXUS festival venues and university transportation.
        </p>
      </header>

      {/* MAIN TWO-COLUMN CONTENT */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: 36,
          alignItems: 'start'
        }}>
          {/* Left: Gallery, Overview & Amenities */}
          <div>
            <div style={{
              height: 440,
              borderRadius: 16,
              overflow: 'hidden',
              marginBottom: 32,
              border: '1px solid var(--border)',
              position: 'relative'
            }}>
              <img 
                src={hotel.image} 
                alt={hotel.name} 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
              />
              <button
                type="button"
                onClick={() => toggleHotelFavorite(hotel.id)}
                style={{
                  position: 'absolute',
                  top: 20,
                  right: 20,
                  background: 'rgba(10, 9, 8, 0.8)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '50%',
                  width: 44,
                  height: 44,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: favorite ? '#ef4444' : '#fff',
                  fontSize: 22,
                  cursor: 'pointer'
                }}
                title={favorite ? "Remove from wishlist" : "Add to wishlist"}
              >
                {favorite ? '♥' : '♡'}
              </button>
            </div>

            {/* Overview Card */}
            <div style={{
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 16,
              padding: 32,
              marginBottom: 32
            }}>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 26, color: '#fff', marginBottom: 16 }}>
                Experience & Comfort
              </h3>
              <p style={{ color: 'var(--text)', fontSize: 15, lineHeight: 1.7, marginBottom: 20 }}>
                Located conveniently in <strong>{hotel.location}</strong>, {hotel.name} offers contemporary hospitality, peaceful acoustic-insulated rooms, and luxury amenities tailored for concert attendees, university delegates, and travelers.
              </p>

              {/* Amenities Grid */}
              <h4 style={{ color: '#fff', fontSize: 16, marginBottom: 14 }}>Included Amenities</h4>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                gap: 12,
                fontSize: 13,
                color: 'var(--muted)'
              }}>
                <div style={{ background: 'var(--card-2)', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)' }}>
                  📶 High-Speed Wi-Fi
                </div>
                <div style={{ background: 'var(--card-2)', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)' }}>
                  ☕ Buffet Breakfast
                </div>
                <div style={{ background: 'var(--card-2)', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)' }}>
                  🚗 Free Valet Parking
                </div>
                <div style={{ background: 'var(--card-2)', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)' }}>
                  🛎️ 24/7 Concierge
                </div>
                <div style={{ background: 'var(--card-2)', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)' }}>
                  🏊 Swimming Pool
                </div>
                <div style={{ background: 'var(--card-2)', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)' }}>
                  🏋️ Fitness Center
                </div>
              </div>
            </div>

            {/* Nearby Events in this City */}
            {nearbyEvents.length > 0 && (
              <div style={{
                background: 'var(--card)',
                border: '1px solid var(--border)',
                borderRadius: 16,
                padding: 32
              }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 24, color: '#fff', marginBottom: 12 }}>
                  NEXUS Events near {hotel.location}
                </h3>
                <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 20 }}>
                  Catch these experiences happening close to this property during your stay:
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
                  {nearbyEvents.map(ev => (
                    <Link
                      key={ev.id}
                      to={`/events/${ev.id}`}
                      style={{
                        background: 'var(--card-2)',
                        border: '1px solid var(--border)',
                        borderRadius: 12,
                        padding: 16,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between'
                      }}
                    >
                      <div>
                        <span className="badge badge-accent" style={{ marginBottom: 8 }}>{ev.category}</span>
                        <h4 style={{ color: '#fff', fontSize: 14, fontWeight: 600, marginBottom: 6 }}>{ev.title}</h4>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>📅 {ev.date} · 📍 {ev.venue}</div>
                      </div>
                      <div style={{ marginTop: 12, color: 'var(--accent)', fontSize: 12, fontWeight: 600 }}>
                        View Event Pass →
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Booking Form Card */}
          <aside style={{ position: 'sticky', top: 90 }}>
            <div style={{
              background: 'var(--card)',
              border: '1px solid var(--border-accent)',
              borderRadius: 16,
              padding: 28,
              boxShadow: '0 15px 40px rgba(0,0,0,0.6)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 }}>
                <div>
                  <span style={{ fontFamily: 'var(--font-serif)', fontSize: 36, color: '#fff' }}>
                    ₹{hotel.price.toLocaleString()}
                  </span>
                  <span style={{ color: 'var(--muted)', fontSize: 13 }}> / night</span>
                </div>
                <span className="badge badge-accent">Instant Confirmation</span>
              </div>

              {bookingSuccess ? (
                <div style={{
                  background: 'var(--card-2)',
                  border: '1px solid var(--green)',
                  borderRadius: 12,
                  padding: 24,
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: 40, marginBottom: 8 }}>🎉</div>
                  <h4 style={{ color: '#fff', fontSize: 20, marginBottom: 8 }}>Stay Reserved!</h4>
                  <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 16 }}>
                    Confirmation has been saved to your browser and sent to <strong>{email}</strong>.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <Link to="/dashboard" className="btn btn-primary" style={{ justifyContent: 'center' }}>
                      View in Dashboard →
                    </Link>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => setBookingSuccess(false)}
                      style={{ justifyContent: 'center' }}
                    >
                      Book Another Stay
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleBooking}>
                  {validationError && (
                    <div className="alert-box error" style={{ marginBottom: 16 }}>
                      ⚠️ {validationError}
                    </div>
                  )}

                  <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 16, width: '100%' }}>
                    <label htmlFor="hotelGuestName" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#e5e0ed', marginBottom: 2 }}>
                      Primary Guest Name
                    </label>
                    <input
                      ref={nameInputRef}
                      id="hotelGuestName"
                      type="text"
                      className="input"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="e.g. Aarav Mehta"
                      style={{
                        display: 'block',
                        width: '100%',
                        backgroundColor: '#17151f',
                        color: '#ffffff',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        borderRadius: 8,
                        padding: '12px 14px',
                        fontSize: 14,
                        boxSizing: 'border-box'
                      }}
                      required
                    />
                  </div>

                  <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 16, width: '100%' }}>
                    <label htmlFor="hotelGuestEmail" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#e5e0ed', marginBottom: 2 }}>
                      Contact Email
                    </label>
                    <input
                      id="hotelGuestEmail"
                      type="email"
                      className="input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="guest@domain.com"
                      style={{
                        display: 'block',
                        width: '100%',
                        backgroundColor: '#17151f',
                        color: '#ffffff',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        borderRadius: 8,
                        padding: '12px 14px',
                        fontSize: 14,
                        boxSizing: 'border-box'
                      }}
                      required
                    />
                  </div>

                  <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 16, width: '100%' }}>
                    <label htmlFor="roomTierSelect" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#e5e0ed', marginBottom: 2 }}>
                      Room Tier
                    </label>
                    <select
                      id="roomTierSelect"
                      className="input"
                      value={roomType}
                      onChange={(e) => setRoomType(e.target.value)}
                      style={{
                        display: 'block',
                        width: '100%',
                        backgroundColor: '#17151f',
                        color: '#ffffff',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        borderRadius: 8,
                        padding: '12px 14px',
                        fontSize: 14,
                        boxSizing: 'border-box'
                      }}
                    >
                      <option value="Standard Deluxe">Standard Deluxe</option>
                      <option value="Deluxe Suite">Deluxe Suite</option>
                      <option value="Executive Suite">Executive Suite (+40%)</option>
                      <option value="Presidential Suite">Presidential Suite (+100%)</option>
                    </select>
                  </div>

                  {/* Dates Row */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                    <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 0, width: '100%' }}>
                      <label htmlFor="hotelCheckIn" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#e5e0ed', marginBottom: 2 }}>
                        Check-in
                      </label>
                      <input
                        id="hotelCheckIn"
                        type="date"
                        className="input"
                        value={checkIn}
                        onChange={(e) => setCheckIn(e.target.value)}
                        style={{
                          display: 'block',
                          width: '100%',
                          backgroundColor: '#17151f',
                          color: '#ffffff',
                          border: '1px solid rgba(255, 255, 255, 0.2)',
                          borderRadius: 8,
                          padding: '11px 12px',
                          fontSize: 14,
                          colorScheme: 'dark',
                          boxSizing: 'border-box'
                        }}
                        required
                      />
                    </div>
                    <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 0, width: '100%' }}>
                      <label htmlFor="hotelCheckOut" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#e5e0ed', marginBottom: 2 }}>
                        Check-out
                      </label>
                      <input
                        id="hotelCheckOut"
                        type="date"
                        className="input"
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        style={{
                          display: 'block',
                          width: '100%',
                          backgroundColor: '#17151f',
                          color: '#ffffff',
                          border: '1px solid rgba(255, 255, 255, 0.2)',
                          borderRadius: 8,
                          padding: '11px 12px',
                          fontSize: 14,
                          colorScheme: 'dark',
                          boxSizing: 'border-box'
                        }}
                        required
                      />
                    </div>
                  </div>

                  {/* Guest Counter */}
                  <div className="form-group">
                    <label>Number of Guests</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ width: 36, height: 36, padding: 0 }}
                        onClick={() => setGuests(prev => Math.max(1, prev - 1))}
                        disabled={guests <= 1}
                      >
                        -
                      </button>
                      <span style={{ fontSize: 16, fontWeight: 700, color: '#fff', minWidth: 24, textAlign: 'center' }}>
                        {guests}
                      </span>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ width: 36, height: 36, padding: 0 }}
                        onClick={() => setGuests(prev => Math.min(6, prev + 1))}
                        disabled={guests >= 6}
                      >
                        +
                      </button>
                      <span style={{ fontSize: 13, color: 'var(--muted)' }}>Adult Guests</span>
                    </div>
                  </div>

                  {/* Total Calculation */}
                  <div style={{
                    background: 'var(--card-2)',
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    padding: 16,
                    marginBottom: 20,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{nights} Night(s) Stay</div>
                      <div style={{ fontSize: 11, color: 'var(--muted-2)' }}>Taxes included</div>
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--accent)' }}>
                      ₹{totalPrice.toLocaleString()}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ width: '100%', padding: '16px', fontSize: 14 }}
                  >
                    Confirm Stay Reservation →
                  </button>
                </form>
              )}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
