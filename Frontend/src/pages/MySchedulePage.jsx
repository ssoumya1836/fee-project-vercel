

import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSavedEvents } from '../context/SavedEventsContext';
import EventNotes from '../components/schedule/EventNotes';

export default function MySchedulePage() {
  const { user, logout } = useAuth();
  const {
    tickets,
    cancelTicket,
    bookmarks,
    hotelBookings,
    cancelHotelBooking,
    allEvents
  } = useSavedEvents();

  // Find full event objects for bookmarked IDs
  const bookmarkedEvents = allEvents.filter(e =>
    bookmarks.some(bid => String(bid) === String(e.id))
  );

  return (
    <div id="main-content" className="section">
      <header className="page-head" style={{ paddingLeft: 0, paddingRight: 0 }}>
        <div className="eyebrow" style={{ color: 'var(--green)' }}>
          PROTECTED MEMBER PORTAL
        </div>
        <h1>
          My Campus <em>Schedule & Stays.</em>
        </h1>
        <p>
          Welcome, {user?.name || "Member"}. Here are your confirmed ticket passes, hotel reservations, event bookmarks, and personal itinerary.
        </p>
      </header>

      {/* STUDENT PROFILE CARD */}
      <div style={{
        background: 'var(--card)',
        border: '1px solid var(--border)',
        borderRadius: 14,
        padding: 24,
        marginBottom: 32,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 16
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 54,
            height: 54,
            borderRadius: '50%',
            background: 'var(--accent-subtle)',
            border: '1px solid var(--border-accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 22,
            color: 'var(--accent)'
          }}>
            🎓
          </div>
          <div>
            <h3 style={{ color: '#fff', fontSize: 18, marginBottom: 4 }}>{user?.name}</h3>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)' }}>
              Roll: <strong>{user?.rollNo}</strong> · {user?.email} · {user?.year} ({user?.department})
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <Link to="/dashboard" className="btn btn-sm btn-primary">
            Dashboard
          </Link>
          <button onClick={logout} className="btn btn-sm btn-outline">
            Sign Out
          </button>
        </div>
      </div>

      {/* SECTION 1: CONFIRMED TICKETS */}
      <section style={{ marginBottom: 48 }}>
        <div className="section-title">
          <span className="idx">01 / Passes</span>
          <h2>Confirmed Event Tickets</h2>
          <span className="count">{tickets.length} passes</span>
        </div>

        {tickets.length === 0 ? (
          <div style={{
            padding: 40,
            textAlign: 'center',
            color: 'var(--muted)',
            border: '1px dashed var(--border)',
            borderRadius: 12,
            background: 'var(--card)'
          }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🎟️</div>
            <h3>No tickets booked yet</h3>
            <p style={{ fontSize: 13, marginTop: 4, marginBottom: 16 }}>
              Browse on-campus or off-campus events to reserve passes.
            </p>
            <Link to="/on-campus" className="btn btn-primary">
              Explore On-Campus Events →
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
            {tickets.map(tkt => (
              <article
                key={tkt.ticketId}
                style={{
                  background: 'var(--card)',
                  border: '1px solid var(--border-accent)',
                  borderRadius: 14,
                  padding: 24,
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <span className="badge badge-accent">
                    {tkt.ticketId}
                  </span>
                  <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--green)' }}>
                    ● Valid Entry
                  </span>
                </div>

                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, color: '#fff', marginBottom: 8 }}>
                  {tkt.eventTitle}
                </h3>

                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)', lineHeight: 1.6, marginBottom: 16, flex: 1 }}>
                  <div>📅 <strong>Date:</strong> {tkt.eventDate || "Upcoming"}</div>
                  <div>📍 <strong>Venue:</strong> {tkt.eventVenue || "Campus Grounds"}</div>
                  <div>👤 <strong>Delegate:</strong> {tkt.attendeeName} ({tkt.quantity} Pass{tkt.quantity > 1 ? 'es' : ''})</div>
                  <div>💳 <strong>Total:</strong> {tkt.totalCost === 0 ? 'FREE' : `₹${tkt.totalCost}`}</div>
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: 14,
                  borderTop: '1px solid var(--border)'
                }}>
                  <Link to={`/events/${tkt.eventId}`} style={{ fontSize: 12, color: 'var(--accent)' }}>
                    Event Page →
                  </Link>

                  <button
                    onClick={async () => {
                      if (window.confirm(`Are you sure you want to cancel pass ${tkt.ticketId}?`)) {
                        await cancelTicket(tkt.ticketId);
                      }
                    }}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: 'var(--red)', fontFamily: 'var(--font-mono)' }}
                  >
                    Cancel Booking
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 2: RESERVED HOTEL ACCOMMODATIONS */}
      <section style={{ marginBottom: 48 }}>
        <div className="section-title">
          <span className="idx">02 / Stays</span>
          <h2>Reserved Hotel Stays</h2>
          <span className="count">{hotelBookings.length} stays</span>
        </div>

        {hotelBookings.length === 0 ? (
          <div style={{
            padding: 30,
            textAlign: 'center',
            color: 'var(--muted)',
            border: '1px dashed var(--border)',
            borderRadius: 12,
            background: 'var(--card)'
          }}>
            <div style={{ fontSize: 28, marginBottom: 6 }}>🏨</div>
            <p style={{ fontSize: 13, marginBottom: 12 }}>No hotel stays reserved yet.</p>
            <Link to="/hotels" className="btn btn-sm btn-outline">
              Find Hotels Near Events →
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
            {hotelBookings.map(hb => (
              <article
                key={hb.bookingId}
                style={{
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: 14,
                  padding: 24,
                  display: 'flex',
                  flexDirection: 'column'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span className="badge badge-accent">Ref: {hb.bookingId}</span>
                  <span style={{ fontSize: 11, color: 'var(--green)', fontFamily: 'var(--font-mono)' }}>● Confirmed</span>
                </div>
                <h3 style={{ color: '#fff', fontSize: 18, marginBottom: 6 }}>{hb.hotelName}</h3>
                <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.6, marginBottom: 14, flex: 1 }}>
                  <div>📍 <strong>City:</strong> {hb.location}</div>
                  <div>📅 <strong>Dates:</strong> {hb.checkIn} to {hb.checkOut} ({hb.nights || 1} nights)</div>
                  <div>👥 <strong>Guests:</strong> {hb.guests} ({hb.roomType || "Deluxe Suite"})</div>
                  <div>💰 <strong>Total Due:</strong> ₹{hb.totalPrice ? hb.totalPrice.toLocaleString() : "Paid"}</div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                  <Link to={`/hotels/${hb.hotelId}`} style={{ fontSize: 12, color: 'var(--accent)' }}>
                    Hotel Page →
                  </Link>
                  <button
                    onClick={async () => {
                      if (window.confirm(`Cancel reservation ${hb.bookingId} at ${hb.hotelName}?`)) {
                        await cancelHotelBooking(hb.bookingId);
                      }
                    }}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: 'var(--red)', fontFamily: 'var(--font-mono)' }}
                  >
                    Cancel Stay
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 3: BOOKMARKED / SAVED EVENTS */}
      <section style={{ marginBottom: 48 }}>
        <div className="section-title">
          <span className="idx">03 / Wishlist</span>
          <h2>Saved Bookmarks</h2>
          <span className="count">{bookmarkedEvents.length} events</span>
        </div>

        {bookmarkedEvents.length === 0 ? (
          <div style={{ color: 'var(--muted)', fontSize: 14, padding: '20px 0' }}>
            No bookmarked events. Click the star icon (☆) on any event card to save it here!
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
            {bookmarkedEvents.map(e => (
              <div
                key={e.id}
                style={{
                  background: 'var(--card-2)',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: 16
                }}
              >
                <span className="badge badge-accent" style={{ marginBottom: 6 }}>{e.category}</span>
                <h4 style={{ color: '#fff', fontSize: 16, marginBottom: 6 }}>{e.title}</h4>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12 }}>
                  📅 {e.date} · 📍 {e.venue}
                </div>
                <Link to={`/events/${e.id}`} className="btn btn-sm btn-outline">
                  View Details →
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 4: PERSONAL EVENT NOTES (Notes App Mini-Project) */}
      <section>
        <div className="section-title">
          <span className="idx">04 / Notes</span>
          <h2>Event Memos & Reminders</h2>
        </div>
        <EventNotes />
      </section>
    </div>
  );
}
