import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSavedEvents } from '../context/SavedEventsContext';

/**
 * DashboardPage Component
 * Demonstrates:
 * 1. Global state consumption (AuthContext, SavedEventsContext)
 * 2. Responsive CSS Grid & Box Model layout
 * 3. Screen-friendly formatting (lines within visible bounds)
 */
export default function DashboardPage() {
  const { user, logout } = useAuth();
  const {
    tickets,
    bookmarks,
    hotelBookings,
    hotelFavorites
  } = useSavedEvents();

  return (
    <div id="main-content" style={{ minHeight: '85vh', paddingBottom: 60 }}>
      {/* HEADER BANNER */}
      <header className="page-head" style={{ paddingBottom: 32 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: 20
          }}
        >
          <div>
            <span className="eyebrow">MEMBER DASHBOARD</span>
            <h1>
              Welcome back, <em>{user?.name?.split(' ')[0] || 'Member'}!</em>
            </h1>
            <p style={{ marginTop: 8 }}>
              Track your registered event passes, reserved hotel stays, saved
              favorites, and schedule notes.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/my-schedule" className="btn btn-outline">
              📅 Full Schedule &amp; Notes
            </Link>
            <button
              type="button"
              className="btn btn-outline"
              onClick={logout}
              style={{
                color: 'var(--red)',
                borderColor: 'rgba(239, 68, 68, 0.3)'
              }}
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <section className="section" style={{ paddingTop: 0 }}>
        {/* STATS TILES (CSS Grid, CSS Box Model) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 20,
            marginBottom: 36
          }}
        >
          {/* Card 1: Event Tickets */}
          <div
            style={{
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 14,
              padding: 24,
              position: 'relative'
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--muted)',
                  textTransform: 'uppercase',
                  letterSpacing: 1
                }}
              >
                My Event Passes
              </span>
              <span style={{ fontSize: 20 }}>🎟️</span>
            </div>
            <div
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 42,
                color: '#fff',
                lineHeight: 1
              }}
            >
              {tickets.length}
            </div>
            <div
              style={{
                fontSize: 12,
                color: 'var(--accent)',
                marginTop: 8,
                fontWeight: 600
              }}
            >
              <Link to="/my-schedule">View Registered Passes →</Link>
            </div>
          </div>

          {/* Card 2: Hotel Stays */}
          <div
            style={{
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 14,
              padding: 24,
              position: 'relative'
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--muted)',
                  textTransform: 'uppercase',
                  letterSpacing: 1
                }}
              >
                Hotel Stays Reserved
              </span>
              <span style={{ fontSize: 20 }}>🏨</span>
            </div>
            <div
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 42,
                color: '#fff',
                lineHeight: 1
              }}
            >
              {hotelBookings.length}
            </div>
            <div
              style={{
                fontSize: 12,
                color: 'var(--accent)',
                marginTop: 8,
                fontWeight: 600
              }}
            >
              <Link to="/hotels">Browse More Stays →</Link>
            </div>
          </div>

          {/* Card 3: Wishlist / Saved */}
          <div
            style={{
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 14,
              padding: 24,
              position: 'relative'
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--muted)',
                  textTransform: 'uppercase',
                  letterSpacing: 1
                }}
              >
                Saved Favorites
              </span>
              <span style={{ fontSize: 20 }}>★</span>
            </div>
            <div
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 42,
                color: '#fff',
                lineHeight: 1
              }}
            >
              {bookmarks.length + hotelFavorites.length}
            </div>
            <div
              style={{
                fontSize: 12,
                color: 'var(--muted)',
                marginTop: 8
              }}
            >
              {bookmarks.length} events · {hotelFavorites.length} stays
            </div>
          </div>
        </div>

        {/* 2-COLUMN MAIN DASHBOARD GRID */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 32,
            alignItems: 'start'
          }}
        >
          {/* Left Column: Upcoming Passes & Stays */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
            {/* Registered Tickets Feed */}
            <div
              style={{
                background: 'var(--card)',
                border: '1px solid var(--border)',
                borderRadius: 16,
                padding: 28
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 20,
                  flexWrap: 'wrap',
                  gap: 10
                }}
              >
                <h3
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: 24,
                    color: '#fff'
                  }}
                >
                  Confirmed Event Passes
                </h3>
                <Link to="/on-campus" className="btn btn-sm btn-outline">
                  + Explore Events
                </Link>
              </div>

              {tickets.length === 0 ? (
                <p style={{ color: 'var(--muted)', fontSize: 14 }}>
                  No passes registered yet.{' '}
                  <Link to="/on-campus" style={{ color: 'var(--accent)' }}>
                    Browse On-Campus events
                  </Link>
                  .
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {tickets.map((t) => (
                    <div
                      key={t.ticketId}
                      style={{
                        background: 'rgba(255, 255, 255, 0.02)',
                        border: '1px solid var(--border)',
                        borderRadius: 12,
                        padding: 16,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 14
                      }}
                    >
                      <div>
                        <div
                          style={{
                            display: 'flex',
                            gap: 8,
                            alignItems: 'center',
                            marginBottom: 4
                          }}
                        >
                          <span className="badge badge-accent">
                            🎟️ {t.tier}
                          </span>
                          <span
                            style={{
                              fontSize: 12,
                              fontFamily: 'var(--font-mono)',
                              color: 'var(--muted)'
                            }}
                          >
                            Pass #{t.ticketId}
                          </span>
                        </div>
                        <h4
                          style={{
                            color: '#fff',
                            fontSize: 16,
                            fontWeight: 600
                          }}
                        >
                          {t.eventTitle}
                        </h4>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                          👤 Attendee: {t.attendeeName} ({t.quantity} seat
                          {t.quantity > 1 ? 's' : ''})
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div
                          style={{
                            fontSize: 16,
                            fontWeight: 700,
                            color: 'var(--accent)'
                          }}
                        >
                          {t.totalCost === 0
                            ? 'Free Pass'
                            : `₹${t.totalCost.toLocaleString()}`}
                        </div>
                        <span style={{ fontSize: 11, color: 'var(--green)' }}>
                          ● Active Pass
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Hotel Reservations Feed */}
            <div
              style={{
                background: 'var(--card)',
                border: '1px solid var(--border)',
                borderRadius: 16,
                padding: 28
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 20,
                  flexWrap: 'wrap',
                  gap: 10
                }}
              >
                <h3
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: 24,
                    color: '#fff'
                  }}
                >
                  Partner Hotel Reservations
                </h3>
                <Link to="/hotels" className="btn btn-sm btn-outline">
                  + Book Stays
                </Link>
              </div>

              {hotelBookings.length === 0 ? (
                <p style={{ color: 'var(--muted)', fontSize: 14 }}>
                  No hotel stays reserved yet.{' '}
                  <Link to="/hotels" style={{ color: 'var(--accent)' }}>
                    Discover partner hotels
                  </Link>
                  .
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {hotelBookings.map((hb) => (
                    <div
                      key={hb.bookingId}
                      style={{
                        background: 'rgba(255, 255, 255, 0.02)',
                        border: '1px solid var(--border)',
                        borderRadius: 12,
                        padding: 16,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 14
                      }}
                    >
                      <div>
                        <div
                          style={{
                            display: 'flex',
                            gap: 8,
                            alignItems: 'center',
                            marginBottom: 4
                          }}
                        >
                          <span className="badge badge-accent">
                            🏨 {hb.roomType || 'Stay'}
                          </span>
                          <span
                            style={{
                              fontSize: 12,
                              fontFamily: 'var(--font-mono)',
                              color: 'var(--muted)'
                            }}
                          >
                            Ref: {hb.bookingId}
                          </span>
                        </div>
                        <h4
                          style={{
                            color: '#fff',
                            fontSize: 16,
                            fontWeight: 600
                          }}
                        >
                          {hb.hotelName}
                        </h4>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                          📍 {hb.location} · 📅 {hb.checkIn} to {hb.checkOut}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div
                          style={{
                            fontSize: 16,
                            fontWeight: 700,
                            color: 'var(--accent)'
                          }}
                        >
                          ₹
                          {hb.totalPrice
                            ? hb.totalPrice.toLocaleString()
                            : 'Paid'}
                        </div>
                        <span style={{ fontSize: 11, color: 'var(--green)' }}>
                          ● Confirmed
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: User Profile & Quick Actions */}
          <aside style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Profile Overview Card */}
            <div
              style={{
                background: 'var(--card)',
                border: '1px solid var(--border)',
                borderRadius: 16,
                padding: 24
              }}
            >
              <h3
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 22,
                  color: '#fff',
                  marginBottom: 16
                }}
              >
                Member Profile
              </h3>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  marginBottom: 20
                }}
              >
                <div
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: '50%',
                    background: 'var(--accent-subtle)',
                    border: '1px solid var(--border-accent)',
                    color: 'var(--accent)',
                    fontSize: 22,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {user?.name ? user.name.charAt(0) : 'U'}
                </div>
                <div>
                  <div
                    style={{
                      color: '#fff',
                      fontWeight: 600,
                      fontSize: 16
                    }}
                  >
                    {user?.name}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {user?.email}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  fontSize: 13,
                  borderTop: '1px solid var(--border)',
                  paddingTop: 16
                }}
              >
                <div>
                  <strong>University Roll:</strong>{' '}
                  <code>{user?.rollNo || 'N/A'}</code>
                </div>
                <div>
                  <strong>Department:</strong> {user?.department || 'General'}
                </div>
                <div>
                  <strong>Academic Level:</strong> {user?.year || 'Member'}
                </div>
                <div>
                  <strong>Role Status:</strong>{' '}
                  <span
                    style={{
                      textTransform: 'capitalize',
                      color: 'var(--accent)'
                    }}
                  >
                    {user?.role || 'Student'}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Shortcuts */}
            <div
              style={{
                background: 'var(--card)',
                border: '1px solid var(--border)',
                borderRadius: 16,
                padding: 24
              }}
            >
              <h4 style={{ color: '#fff', fontSize: 16, marginBottom: 14 }}>
                Quick Shortcuts
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <Link
                  to="/on-campus"
                  className="btn btn-outline"
                  style={{ justifyContent: 'flex-start' }}
                >
                  🏛️ Campus Workshops &amp; Clubs
                </Link>
                <Link
                  to="/off-campus"
                  className="btn btn-outline"
                  style={{ justifyContent: 'flex-start' }}
                >
                  🌆 City Concerts &amp; Fests
                </Link>
                <Link
                  to="/hotels"
                  className="btn btn-outline"
                  style={{ justifyContent: 'flex-start' }}
                >
                  🏨 Partner Hotels &amp; Stays
                </Link>
                <Link
                  to="/my-schedule"
                  className="btn btn-outline"
                  style={{ justifyContent: 'flex-start' }}
                >
                  📅 My Schedule &amp; Passes
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
