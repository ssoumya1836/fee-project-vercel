import React, { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import TicketBookingModal from '../components/events/TicketBookingModal';
import HotelBookingModal from '../components/hotels/HotelBookingModal';
import { useSavedEvents } from '../context/SavedEventsContext';
import { api } from '../services/api';
import useData from '../hooks/useData';
import { classifyEventStatus } from '../utils/eventDateUtils';

export default function EventDetailPage() {
  const { id } = useParams();
  const { allEvents, isBookmarked, toggleBookmark } = useSavedEvents();

  const localMatch = useMemo(
    () => allEvents.find((e) => String(e.id) === String(id) || e.slug === id || e.externalKey === id),
    [allEvents, id]
  );

  const [fetchedEvent, setFetchedEvent] = useState(null);
  const [loadingEvent, setLoadingEvent] = useState(false);

  useEffect(() => {
    let active = true;
    if (!localMatch && id) {
      setLoadingEvent(true);
      api.getEventById(id)
        .then((ev) => {
          if (active) setFetchedEvent(ev);
        })
        .catch(() => {})
        .finally(() => {
          if (active) setLoadingEvent(false);
        });
    }
    return () => { active = false; };
  }, [id, localMatch]);

  const event = localMatch || fetchedEvent;
  const timeStatus = classifyEventStatus(event);
  const isLive = timeStatus === 'ongoing';
  const isDone = timeStatus === 'past' || event?.status === 'done';

  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedHotelForBooking, setSelectedHotelForBooking] = useState(null);

  const { data: allHotels, loading: hotelsLoading } = useData('/api/hotels');

  const nearbyHotels = useMemo(() => {
    if (!allHotels || allHotels.length === 0) return [];
    if (event?.city) {
      const cityName = event.city.split(',')[0].trim().toLowerCase();
      const cityMatches = allHotels.filter(
        (h) =>
          h.location.toLowerCase().includes(cityName) ||
          cityName.includes(h.location.toLowerCase())
      );
      if (cityMatches.length > 0) return cityMatches.slice(0, 3);
    }
    return allHotels
      .filter((h) => h.location.toLowerCase().includes('chandigarh') || h.rating >= 4.6)
      .slice(0, 3);
  }, [allHotels, event]);

  if (loadingEvent && !event) {
    return (
      <div className="lab-container" style={{ textAlign: 'center', padding: '100px 20px' }}>
        <p style={{ color: 'var(--muted)' }}>Loading verified event details...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="lab-container" style={{ textAlign: 'center', padding: '100px 20px' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 36, color: '#fff', marginBottom: 12 }}>
          Event Not Found
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: 15, marginBottom: 24 }}>
          The event you are looking for (ID: <code>{id}</code>) could not be located in our registry.
        </p>
        <Link to="/on-campus" className="btn btn-primary">
          Browse All Events →
        </Link>
      </div>
    );
  }

  const bookmarked = isBookmarked(event.id);
  const relatedEvents = allEvents
    .filter(
      (e) =>
        e.id !== event.id &&
        classifyEventStatus(e) !== 'past' &&
        (e.category === event.category || e.locationType === event.locationType)
    )
    .slice(0, 3);

  const eventCity = event.city ? event.city.split(',')[0].trim() : 'Chandigarh';
  const timeDisplay =
    event.startTime && event.endTime
      ? `${event.startTime} – ${event.endTime}`
      : (event.startTime || event.time || 'Time TBA');

  return (
    <div id="main-content">
      <div
        style={{
          maxWidth: 1400,
          margin: '0 auto',
          padding: '24px 60px 0',
          fontFamily: 'var(--font-mono)',
          fontSize: 11,
          color: 'var(--muted)',
          textTransform: 'uppercase',
          letterSpacing: 1
        }}
      >
        <Link to="/" style={{ color: 'var(--muted)' }}>Home</Link>
        <span style={{ margin: '0 8px' }}>/</span>
        <Link to={event.locationType === 'on-campus' ? '/on-campus' : '/off-campus'} style={{ color: 'var(--muted)' }}>
          {event.locationType === 'on-campus' ? 'On Campus' : 'Off Campus'}
        </Link>
        <span style={{ margin: '0 8px' }}>/</span>
        <span style={{ color: 'var(--accent)' }}>{event.title}</span>
      </div>

      <header className="page-head" style={{ paddingBottom: 24 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 20, flexWrap: 'wrap' }}>
          <span className="eyebrow" style={{ marginBottom: 0 }}>
            {event.category}
          </span>
          {isLive && <span className="badge badge-live">Ongoing Now</span>}
          {!isLive && !isDone && <span className="badge badge-accent">Upcoming</span>}
          {isDone && <span className="badge" style={{ background: 'rgba(74,222,128,0.12)', color: 'var(--green)' }}>Past / Ended</span>}
          <span className="src-tag">{event.src || (event.locationType === 'on-campus' ? 'OSL' : 'EXT')}</span>
        </div>

        <h1>{event.title}</h1>
        {event.description && (
          <p style={{ fontSize: 17, maxWidth: 800, marginTop: 16 }}>{event.description}</p>
        )}
      </header>

      <section className="section" style={{ paddingTop: 0 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr',
            gap: 32,
            alignItems: 'start'
          }}
        >
          <div>
            {event.image && (
              <div
                style={{
                  position: 'relative',
                  height: 420,
                  borderRadius: 16,
                  overflow: 'hidden',
                  marginBottom: 32,
                  border: '1px solid var(--border)'
                }}
              >
                <img src={event.image} alt={event.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div className="date-badge" style={{ top: 20, left: 20 }}>
                  <div className="day" style={{ fontSize: 24 }}>{event.day}</div>
                  <span className="month">{event.month}</span>
                </div>
              </div>
            )}

            <div
              style={{
                background: 'var(--card)',
                border: '1px solid var(--border)',
                borderRadius: 14,
                padding: 32,
                marginBottom: 32
              }}
            >
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 28, color: '#fff', marginBottom: 16 }}>
                About this Event
              </h3>
              <p style={{ color: 'var(--text)', fontSize: 15, lineHeight: 1.7, marginBottom: 20 }}>
                {event.description || 'Detailed description was not published on the source listing.'}
              </p>
              <p style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.6 }}>
                Organized by <strong>{event.club}</strong> · Timezone: <code>{event.timezone || 'Asia/Kolkata'}</code>.
              </p>
              {event.sourceUrl && (
                <div style={{ marginTop: 16 }}>
                  <a
                    href={event.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm btn-outline"
                  >
                    View Original Official Listing ↗
                  </a>
                </div>
              )}
            </div>

            {event.vendors && event.vendors.length > 0 && (
              <div
                style={{
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: 16,
                  padding: 32,
                  marginBottom: 32
                }}
              >
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 26, color: '#fff', marginBottom: 16 }}>
                  Surrounding Vendors &amp; Services
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
                  {event.vendors.map((vendor, idx) => (
                    <div
                      key={idx}
                      style={{
                        background: 'rgba(255, 255, 255, 0.02)',
                        border: '1px solid var(--border)',
                        borderRadius: 10,
                        padding: 16
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--accent)', textTransform: 'uppercase' }}>
                          {vendor.type}
                        </span>
                        <span style={{ fontSize: 11, color: 'var(--accent-2)', fontWeight: 700 }}>★ {vendor.rating}</span>
                      </div>
                      <h4 style={{ color: '#fff', fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{vendor.name}</h4>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                        📍 {vendor.location} {vendor.distance && `(${vendor.distance})`}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div
              style={{
                background: 'var(--card)',
                border: '1px solid var(--border-accent)',
                borderRadius: 16,
                padding: 32,
                marginBottom: 32
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 20,
                  flexWrap: 'wrap',
                  gap: 12
                }}
              >
                <div>
                  <span className="eyebrow" style={{ marginBottom: 6 }}>
                    NEXUS STAYS INTEGRATION
                  </span>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 26, color: '#fff' }}>
                    Accommodations in {eventCity}
                  </h3>
                </div>
                <Link to={`/hotels?search=${encodeURIComponent(eventCity)}`} className="btn btn-sm btn-outline">
                  View All Stays in {eventCity} →
                </Link>
              </div>

              {hotelsLoading ? (
                <div style={{ padding: '24px', textAlign: 'center', color: 'var(--muted)' }}>
                  Loading partner accommodations...
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
                  {nearbyHotels.map((h) => (
                    <div
                      key={h.id}
                      style={{
                        background: 'var(--card-2)',
                        border: '1px solid var(--border)',
                        borderRadius: 12,
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column'
                      }}
                    >
                      <div style={{ position: 'relative', height: 130 }}>
                        <img src={h.image} alt={h.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <span
                          style={{
                            position: 'absolute',
                            top: 8,
                            left: 8,
                            background: 'rgba(10,9,8,0.8)',
                            fontSize: 10,
                            padding: '3px 8px',
                            borderRadius: 4,
                            color: 'var(--accent)',
                            fontWeight: 700
                          }}
                        >
                          ★ {h.rating} · {h.type}
                        </span>
                      </div>
                      <div style={{ padding: 14, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                        <h4 style={{ color: '#fff', fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{h.name}</h4>
                        <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 12 }}>📍 {h.location}</div>
                        <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--accent)' }}>
                              ₹{h.price.toLocaleString()}
                            </span>
                            <span style={{ fontSize: 10, color: 'var(--muted)' }}>/nt</span>
                          </div>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <Link to={`/hotels/${h.id}`} className="btn btn-sm btn-outline" style={{ padding: '4px 8px', fontSize: 11 }}>
                              Info
                            </Link>
                            <button
                              type="button"
                              className="btn btn-sm btn-primary"
                              style={{ padding: '4px 10px', fontSize: 11 }}
                              onClick={() => setSelectedHotelForBooking(h)}
                            >
                              Book
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <aside style={{ position: 'sticky', top: 90 }}>
            <div
              style={{
                background: 'var(--card)',
                border: '1px solid var(--border-accent)',
                borderRadius: 16,
                padding: 28,
                boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <span className="badge badge-accent">
                  {isDone ? 'Completed Event' : 'Registration Pass'}
                </span>
                <button
                  type="button"
                  onClick={() => toggleBookmark(event.id)}
                  style={{
                    background: 'var(--card-2)',
                    border: '1px solid var(--border)',
                    borderRadius: '50%',
                    width: 36,
                    height: 36,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: bookmarked ? 'var(--accent)' : 'var(--muted)',
                    fontSize: 16,
                    cursor: 'pointer'
                  }}
                  title={bookmarked ? 'Remove bookmark' : 'Save bookmark'}
                >
                  {bookmarked ? '★' : '☆'}
                </button>
              </div>

              <div style={{ fontFamily: 'var(--font-serif)', fontSize: 34, color: '#fff', marginBottom: 6 }}>
                {event.priceAmount === 0 ? 'FREE' : `₹${event.priceAmount}`}
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 20, fontFamily: 'var(--font-mono)' }}>
                {event.registrationStatus || event.price || 'See official listing'}
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  borderTop: '1px solid var(--border)',
                  paddingTop: 16,
                  marginBottom: 24,
                  fontSize: 13,
                  color: 'var(--muted)'
                }}
              >
                <div>📅 <strong>Start Date:</strong> {event.startDate || event.date}</div>
                {event.endDate && <div>📅 <strong>End Date:</strong> {event.endDate}</div>}
                <div>⏰ <strong>Time:</strong> {timeDisplay} (IST)</div>
                <div>📍 <strong>Venue:</strong> {event.venue}</div>
                <div>👥 <strong>Organizing Club:</strong> {event.club}</div>
                {event.total !== null && event.total !== undefined && (
                  <div>
                    📊 <strong>Availability:</strong> {event.left ?? 0} / {event.total} spots remaining
                  </div>
                )}
                {event.registered !== null && event.registered !== undefined && (
                  <div>
                    ✅ <strong>Attendance / Going:</strong> {event.registered}
                  </div>
                )}
              </div>

              {!isDone ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setBookingOpen(true)}
                  style={{ width: '100%', padding: '16px', fontSize: 13 }}
                >
                  {event.priceAmount === 0 ? 'Reserve Free Spot ↗' : 'Book Tickets Now ↗'}
                </button>
              ) : (
                <div className="alert-box" style={{ textAlign: 'center', fontSize: 13 }}>
                  This event has ended.
                </div>
              )}

              {event.sourceUrl && (
                <a
                  href={event.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline"
                  style={{ width: '100%', marginTop: 12, padding: '12px', fontSize: 12, justifyContent: 'center' }}
                >
                  🔗 Official Event Page ↗
                </a>
              )}
            </div>
          </aside>
        </div>

        {relatedEvents.length > 0 && (
          <div style={{ marginTop: 60, borderTop: '1px solid var(--border)', paddingTop: 40 }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 32, color: '#fff', marginBottom: 24 }}>
              Upcoming Events You Might Like
            </h3>
            <div className="events-grid">
              {relatedEvents.map((re) => (
                <div key={re.id} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, padding: 18 }}>
                  <span className="badge badge-accent" style={{ marginBottom: 8 }}>{re.category}</span>
                  <h4 style={{ color: '#fff', fontSize: 18, marginBottom: 8 }}>{re.title}</h4>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12 }}>📅 {re.date} · 📍 {re.venue}</div>
                  <Link to={`/events/${re.slug || re.id}`} className="btn btn-sm btn-outline">
                    View Event →
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <TicketBookingModal event={event} isOpen={bookingOpen} onClose={() => setBookingOpen(false)} />
      <HotelBookingModal
        hotel={selectedHotelForBooking}
        isOpen={Boolean(selectedHotelForBooking)}
        onClose={() => setSelectedHotelForBooking(null)}
      />
    </div>
  );
}
