
import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import Modal from '../common/Modal';
import { useSavedEvents } from '../../context/SavedEventsContext';
import { useAuth } from '../../context/AuthContext';

export default function HotelBookingModal({ hotel, isOpen, onClose }) {
  const { user } = useAuth();
  const { bookHotel } = useSavedEvents();

  // Controlled form inputs
  const [guestName, setGuestName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [guests, setGuests] = useState(1);
  const [roomType, setRoomType] = useState('Deluxe Suite');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  
  const [errorMsg, setErrorMsg] = useState('');
  const [success, setSuccess] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const nameInputRef = useRef(null);

  // Pre-fill user data if logged in
  useEffect(() => {
    if (isOpen) {
      if (user) {
        setGuestName(user.name || '');
        setEmail(user.email || '');
      }
      // Set default checkin tomorrow, checkout day after tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dayAfter = new Date();
      dayAfter.setDate(dayAfter.getDate() + 3);

      setCheckIn(tomorrow.toISOString().split('T')[0]);
      setCheckOut(dayAfter.toISOString().split('T')[0]);
      setSuccess(false);
      setErrorMsg('');

      setTimeout(() => {
        nameInputRef.current?.focus();
      }, 100);
    }
  }, [isOpen, user]);

  if (!hotel) return null;

  // Calculate nights
  const calculateNights = () => {
    if (!checkIn || !checkOut) return 1;
    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    const diff = Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  };

  const nights = calculateNights();
  const baseRate = hotel.price || 3500;
  const roomMultiplier = roomType === 'Executive Suite' ? 1.4 : roomType === 'Presidential Suite' ? 2.0 : 1.0;
  const totalStayPrice = Math.round(baseRate * nights * roomMultiplier);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!guestName.trim()) {
      setErrorMsg('Please enter the primary guest name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please provide a valid email address.');
      return;
    }
    if (!checkIn || !checkOut) {
      setErrorMsg('Please select both Check-In and Check-Out dates.');
      return;
    }
    if (new Date(checkOut) <= new Date(checkIn)) {
      setErrorMsg('Check-out date must be strictly after the check-in date.');
      return;
    }

    try {
      const booking = await bookHotel({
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
        totalPrice: totalStayPrice,
        specialRequests
      });

      setConfirmedBooking(booking);
      setSuccess(true);

      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {
        // safe fallback
      }
    } catch (err) {
      setErrorMsg(err.message || 'Could not confirm hotel reservation.');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={success ? "Booking Confirmed! 🎉" : `Reserve Stay — ${hotel.name}`}>
      {success && confirmedBooking ? (
        <div style={{ textAlign: 'center', padding: '16px 8px' }}>
          <div style={{ fontSize: 44, marginBottom: 12 }}>🏨✨</div>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 26, color: '#fff', marginBottom: 8 }}>
            Reservation Guaranteed!
          </h3>
          <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 20 }}>
            Confirmation sent to <strong>{confirmedBooking.email}</strong>. Reference: <code>{confirmedBooking.bookingId}</code>
          </p>

          <div style={{
            background: 'var(--card-2)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: 20,
            textAlign: 'left',
            marginBottom: 24,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            fontSize: 13
          }}>
            <div><strong>Hotel:</strong> {confirmedBooking.hotelName} ({confirmedBooking.location})</div>
            <div><strong>Dates:</strong> {confirmedBooking.checkIn} to {confirmedBooking.checkOut} ({confirmedBooking.nights} nights)</div>
            <div><strong>Guests:</strong> {confirmedBooking.guests} ({confirmedBooking.roomType})</div>
            <div><strong>Total Due at Check-in:</strong> <span style={{ color: 'var(--accent)', fontWeight: 700 }}>₹{confirmedBooking.totalPrice.toLocaleString()}</span></div>
          </div>

          <button className="btn btn-primary" onClick={onClose} style={{ width: '100%' }}>
            Done & View Stays
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          {errorMsg && (
            <div className="alert-box error" style={{ marginBottom: 16 }}>
              ⚠️ {errorMsg}
            </div>
          )}

          {/* Hotel Summary Header */}
          <div style={{
            display: 'flex',
            gap: 16,
            alignItems: 'center',
            background: 'var(--card-2)',
            padding: 12,
            borderRadius: 10,
            marginBottom: 20,
            border: '1px solid var(--border)'
          }}>
            <img 
              src={hotel.image} 
              alt={hotel.name} 
              style={{ width: 70, height: 50, objectFit: 'cover', borderRadius: 6 }} 
            />
            <div>
              <div style={{ fontWeight: 600, color: '#fff', fontSize: 14 }}>{hotel.name}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>📍 {hotel.location} · ₹{hotel.price}/night</div>
            </div>
          </div>

          {/* Guest Name & Email */}
          <div className="form-group">
            <label htmlFor="guestName">Primary Guest Name *</label>
            <input
              ref={nameInputRef}
              id="guestName"
              type="text"
              className="input"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="e.g. Aarav Mehta"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label htmlFor="email">Email Address *</label>
              <input
                id="email"
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="guest@domain.com"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                type="tel"
                className="input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
              />
            </div>
          </div>

          {/* Room Type & Guests Counter */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label htmlFor="roomType">Room Tier</label>
              <select
                id="roomType"
                className="input"
                value={roomType}
                onChange={(e) => setRoomType(e.target.value)}
              >
                <option value="Standard Deluxe">Standard Deluxe</option>
                <option value="Deluxe Suite">Deluxe Suite</option>
                <option value="Executive Suite">Executive Suite (+40%)</option>
                <option value="Presidential Suite">Presidential Suite (+100%)</option>
              </select>
            </div>

            {/* Guest Counter (Product Card Mini-Project concept) */}
            <div className="form-group">
              <label>Guests</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ width: 36, height: 36, padding: 0 }}
                  onClick={() => setGuests(prev => Math.max(1, prev - 1))}
                  disabled={guests <= 1}
                >
                  -
                </button>
                <span style={{ fontSize: 16, fontWeight: 700, minWidth: 20, textAlign: 'center', color: '#fff' }}>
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
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>Guest(s)</span>
              </div>
            </div>
          </div>

          {/* Dates */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label htmlFor="checkIn">Check-in Date</label>
              <input
                id="checkIn"
                type="date"
                className="input"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="checkOut">Check-out Date</label>
              <input
                id="checkOut"
                type="date"
                className="input"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Special Requests */}
          <div className="form-group">
            <label htmlFor="specialRequests">Special Requests (Optional)</label>
            <input
              id="specialRequests"
              type="text"
              className="input"
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              placeholder="e.g. Quiet room, high floor, early check-in"
            />
          </div>

          {/* Price Calculation Card */}
          <div style={{
            background: 'var(--card-2)',
            border: '1px solid var(--border-accent)',
            borderRadius: 10,
            padding: 16,
            marginBottom: 20,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>{nights} Night(s) Stay · {roomType}</div>
              <div style={{ fontSize: 11, color: 'var(--muted-2)' }}>Taxes & breakfast included</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--accent)' }}>
                ₹{totalStayPrice.toLocaleString()}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button type="button" className="btn btn-outline" onClick={onClose} style={{ flex: 1 }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>
              Confirm Reservation →
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
