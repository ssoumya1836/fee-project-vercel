

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import Modal from '../common/Modal';
import { useSavedEvents } from '../../context/SavedEventsContext';
import { useAuth } from '../../context/AuthContext';
import confetti from 'canvas-confetti';

export default function TicketBookingModal({ event, isOpen, onClose }) {
  const { user } = useAuth();
  const { bookTickets } = useSavedEvents();

  // Controlled Form State
  const [formData, setFormData] = useState({
    name: '',
    rollNo: '',
    email: '',
    tier: 'standard', // standard or vip
    specialRequests: ''
  });

  // Pre-fill user data when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData(prev => ({
        ...prev,
        name: prev.name || user?.name || '',
        rollNo: prev.rollNo || user?.rollNo || '',
        email: prev.email || user?.email || '',
        tier: 'standard',
        specialRequests: ''
      }));
      setQuantity(1);
      setDiscountApplied(false);
      setDiscountCode('');
      setErrors({});
      setBookingSuccess(null);
    }
  }, [isOpen, user]);

  // Counter App State: Ticket Quantity
  const [quantity, setQuantity] = useState(1);
  const [discountCode, setDiscountCode] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);
  const [errors, setErrors] = useState({});
  const [bookingSuccess, setBookingSuccess] = useState(null);

  // Counter increment / decrement handlers
  const handleIncrement = () => setQuantity(q => Math.min(q + 1, 5));
  const handleDecrement = () => setQuantity(q => Math.max(q - 1, 1));

  // Controlled component input change handler
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear validation error when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // React useMemo: Calculate subtotal, tier multiplier, and discount
  const pricing = useMemo(() => {
    if (!event) return { basePrice: 0, subtotal: 0, discount: 0, total: 0 };

    const basePrice = event.priceAmount ?? 0;
    const tierMultiplier = formData.tier === 'vip' ? 1.5 : 1.0;
    const itemPrice = Math.round(basePrice * tierMultiplier);
    const subtotal = itemPrice * quantity;
    const discount = discountApplied ? Math.round(subtotal * 0.2) : 0; // 20% discount
    const total = Math.max(0, subtotal - discount);

    return {
      basePrice,
      itemPrice,
      subtotal,
      discount,
      total
    };
  }, [event, formData.tier, quantity, discountApplied]);

  // Handle promo code submit
  const applyPromo = (e) => {
    e.preventDefault();
    if (discountCode.trim().toUpperCase() === 'CAMPUS20') {
      setDiscountApplied(true);
    } else {
      alert("Invalid coupon code! Try 'CAMPUS20' for 20% off.");
    }
  };

  // Form submission & validation
  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = 'Full name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const ticket = await bookTickets({
        eventId: event.id,
        eventSlug: event.slug,
        eventTitle: event.title,
        eventDate: event.date,
        eventVenue: event.venue,
        quantity,
        tier: formData.tier === 'vip' ? 'VIP Access' : 'Standard Delegate',
        totalCost: pricing.total,
        attendeeName: formData.name,
        attendeeRoll: formData.rollNo,
        attendeeEmail: formData.email,
        specialRequests: formData.specialRequests
      });

      setBookingSuccess(ticket);

      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {
        // Confetti fallback
      }
    } catch (err) {
      setErrors({ submit: err.message || 'Booking failed. Please check backend connection.' });
    }
  };

  const handleResetAndClose = useCallback(() => {
    setBookingSuccess(null);
    setFormData({ name: '', rollNo: '', email: '', tier: 'standard', specialRequests: '' });
    setQuantity(1);
    setDiscountApplied(false);
    setDiscountCode('');
    setErrors({});
    onClose();
  }, [onClose]);

  if (!event) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleResetAndClose}
      title={bookingSuccess ? "Booking Confirmed! 🎉" : `Register for ${event.title}`}
    >
      {bookingSuccess ? (
        <div style={{ textAlign: 'center', padding: '16px 0' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🎟️</div>
          <p style={{ color: 'var(--green)', fontFamily: 'var(--font-mono)', fontSize: 13, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 8 }}>
            Pass Confirmed · ID: {bookingSuccess.ticketId}
          </p>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 26, color: '#fff', marginBottom: 12 }}>
            {bookingSuccess.eventTitle}
          </h3>
          <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 20 }}>
            {quantity} × {bookingSuccess.tier} reserved for <strong>{bookingSuccess.attendeeName}</strong> ({bookingSuccess.attendeeEmail}).
            Saved to your browser's persistent schedule!
          </p>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={handleResetAndClose}>
              Done & View Events
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          {/* Product Card & Ticket Counter UI (Mini Project) */}
          <div style={{
            background: 'var(--bg-2)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: 20,
            marginBottom: 24
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <span className="badge badge-accent" style={{ marginBottom: 6 }}>Ticket Counter UI</span>
                <h4 style={{ color: '#fff', fontSize: 16 }}>{event.title}</h4>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>📍 {event.venue}</span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: 24, color: 'var(--accent)' }}>
                  {pricing.itemPrice === 0 ? 'FREE' : `₹${pricing.itemPrice}`}
                </div>
                <div style={{ fontSize: 10, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>per delegate</div>
              </div>
            </div>

            {/* Ticket Tier Selector (Radio Controlled Component) */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
              <label style={{
                flex: 1,
                padding: '10px 14px',
                borderRadius: 8,
                border: `1px solid ${formData.tier === 'standard' ? 'var(--accent)' : 'var(--border)'}`,
                background: formData.tier === 'standard' ? 'var(--accent-subtle)' : 'transparent',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 13
              }}>
                <input
                  type="radio"
                  name="tier"
                  value="standard"
                  checked={formData.tier === 'standard'}
                  onChange={handleInputChange}
                />
                <span>Standard Pass</span>
              </label>

              <label style={{
                flex: 1,
                padding: '10px 14px',
                borderRadius: 8,
                border: `1px solid ${formData.tier === 'vip' ? 'var(--accent)' : 'var(--border)'}`,
                background: formData.tier === 'vip' ? 'var(--accent-subtle)' : 'transparent',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 13
              }}>
                <input
                  type="radio"
                  name="tier"
                  value="vip"
                  checked={formData.tier === 'vip'}
                  onChange={handleInputChange}
                />
                <span>VIP Priority Pass (+50%)</span>
              </label>
            </div>

            {/* Quantity Counter UI */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase' }}>
                Number of Tickets:
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button
                  type="button"
                  onClick={handleDecrement}
                  disabled={quantity <= 1}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 6,
                    background: 'var(--card)',
                    border: '1px solid var(--border)',
                    color: quantity <= 1 ? 'var(--muted-2)' : '#fff',
                    fontSize: 18,
                    cursor: quantity <= 1 ? 'not-allowed' : 'pointer'
                  }}
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 16, fontWeight: 700, minWidth: 24, textAlign: 'center' }}>
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={handleIncrement}
                  disabled={quantity >= 5}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 6,
                    background: 'var(--card)',
                    border: '1px solid var(--border)',
                    color: quantity >= 5 ? 'var(--muted-2)' : '#fff',
                    fontSize: 18,
                    cursor: quantity >= 5 ? 'not-allowed' : 'pointer'
                  }}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Controlled Form Fields */}
          <div className="form-group">
            <label className="form-label" htmlFor="name">Full Name *</label>
            <input
              id="name"
              name="name"
              type="text"
              className="form-input"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="e.g. Soumya Sharma"
            />
            {errors.name && <div className="form-error">{errors.name}</div>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="rollNo">Student ID / Roll No</label>
              <input
                id="rollNo"
                name="rollNo"
                type="text"
                className="form-input"
                value={formData.rollNo}
                onChange={handleInputChange}
                placeholder="e.g. 2210990000"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="email">Email Address *</label>
              <input
                id="email"
                name="email"
                type="email"
                className="form-input"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="e.g. soumya@campus.edu"
              />
              {errors.email && <div className="form-error">{errors.email}</div>}
            </div>
          </div>

          {/* Coupon Code Section */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            <input
              type="text"
              className="form-input"
              placeholder="Promo code (try 'CAMPUS20')"
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
              style={{ flex: 1 }}
            />
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={applyPromo}
            >
              Apply
            </button>
          </div>

          {/* Pricing Summary (Calculated with useMemo) */}
          <div style={{
            borderTop: '1px solid var(--border)',
            paddingTop: 16,
            marginBottom: 20,
            fontFamily: 'var(--font-mono)',
            fontSize: 12
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, color: 'var(--muted)' }}>
              <span>Subtotal ({quantity} tickets):</span>
              <span>₹{pricing.subtotal}</span>
            </div>
            {discountApplied && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, color: 'var(--green)' }}>
                <span>CAMPUS20 Discount (20% off):</span>
                <span>-₹{pricing.discount}</span>
              </div>
            )}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontWeight: 700,
              fontSize: 15,
              color: '#fff',
              paddingTop: 8,
              borderTop: '1px dashed var(--border)'
            }}>
              <span>Total Payable:</span>
              <span style={{ color: 'var(--accent)' }}>
                {pricing.total === 0 ? 'FREE' : `₹${pricing.total}`}
              </span>
            </div>
          </div>

          {errors.submit && (
            <div className="alert-box error" style={{ marginBottom: 14 }}>
              ⚠️ {errors.submit}
            </div>
          )}

          {/* Form Actions */}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={handleResetAndClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Confirm & Book ({quantity} Pass{quantity > 1 ? 'es' : ''})
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
