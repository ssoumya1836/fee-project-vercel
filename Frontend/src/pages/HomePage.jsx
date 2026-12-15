import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useSavedEvents } from '../context/SavedEventsContext';
import useData from '../hooks/useData';
import { useLiveEvents } from '../hooks/useLiveEvents';
import { classifyEventStatus } from '../utils/eventDateUtils';

/**
 * HomePage Component
 * Demonstrates:
 * 1. Semantic HTML structure
 * 2. Real-time data integration via custom hooks
 * 3. Screen-friendly formatting matching reference image
 */
export default function HomePage() {
  const { allEvents } = useSavedEvents();
  const stats = useMemo(() => {
    const onCampusUpcoming = allEvents.filter(
      (e) => e.locationType === 'on-campus' && classifyEventStatus(e) !== 'past'
    ).length;
    const offCampusUpcoming = allEvents.filter(
      (e) => e.locationType === 'off-campus' && classifyEventStatus(e) !== 'past'
    ).length;
    return {
      onCampusCount: onCampusUpcoming,
      offCampusCount: offCampusUpcoming,
      totalEventsCount: allEvents.length,
    };
  }, [allEvents]);
  const liveEvents = useLiveEvents(allEvents);
  const { data: hotels } = useData('/api/hotels');
  const featuredHotels = (hotels || []).slice(0, 3);

  return (
    <div id="main-content">
      {/* ============ HERO SECTION ============ */}
      <header className="hero" aria-label="Welcome Hero">
        <div className="hero-bg" aria-hidden="true" />
        <div className="hero-overlay" aria-hidden="true" />

        <div className="hero-content">
          <div className="hero-badge">
            <span className="dot" aria-hidden="true" />
            {stats.totalEventsCount}+ Events · 22+ Luxury Stays
          </div>

          <h1>
            <span className="line">The campus &amp;</span>
            <span className="line">city never</span>
            <span className="line">
              <em>stops.</em>
            </span>
          </h1>

          <div className="hero-bottom">
            <div>
              <p className="hero-caption">
                University festivals, concert tours, club workshops, and
                partner hotel stays. Everything happening around you, brought
                together in one unified experience.
              </p>

              <div
                className="hero-cta"
                style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}
              >
                <Link to="/on-campus" className="btn btn-primary">
                  On Campus Events ↗
                </Link>
                <Link to="/off-campus" className="btn btn-outline">
                  City Events →
                </Link>
                <Link
                  to="/hotels"
                  className="btn btn-outline"
                  style={{
                    borderColor: 'var(--accent)',
                    color: 'var(--accent)'
                  }}
                >
                  🏨 Partner Stays →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ============ STATS STRIP ============ */}
      <section className="strip" aria-label="Portal Statistics">
        <div className="strip-inner">
          <div className="strip-item">
            <div className="num">
              {String(stats.onCampusCount).padStart(2, '0')}
            </div>
            <div className="lbl">On Campus Events</div>
            <div className="bar" aria-hidden="true" />
          </div>

          <div className="strip-item">
            <div className="num">
              {String(stats.offCampusCount).padStart(2, '0')}
            </div>
            <div className="lbl">City Fests &amp; Shows</div>
            <div className="bar" aria-hidden="true" />
          </div>

          <div className="strip-item">
            <div className="num">22</div>
            <div className="lbl">Verified Partner Stays</div>
            <div className="bar" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* ============ LIVE NOW ALERT ============ */}
      {liveEvents.length > 0 && (
        <section className="section" style={{ paddingBottom: 10 }}>
          <div
            style={{
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: 14,
              padding: '20px 28px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 16
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span className="live-tag" style={{ position: 'static' }}>
                LIVE NOW
              </span>
              <div>
                <strong style={{ color: '#fff', fontSize: 16 }}>
                  {liveEvents[0].title}
                </strong>
                <p
                  style={{
                    color: 'var(--muted)',
                    fontSize: 13,
                    margin: '2px 0 0'
                  }}
                >
                  {liveEvents[0].venue} · {liveEvents[0].club || liveEvents[0].city}
                </p>
              </div>
            </div>
            <Link
              to={`/events/${liveEvents[0].id}`}
              className="btn btn-sm btn-primary"
            >
              Watch / RSVP Now →
            </Link>
          </div>
        </section>
      )}

      {/* ============ FEATURED EXPERIENCES & STAYS ============ */}
      <section className="section">
        {/* Featured Stays Teaser */}
        <div style={{ marginBottom: 60 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              marginBottom: 28,
              flexWrap: 'wrap',
              gap: 12
            }}
          >
            <div>
              <span className="eyebrow">CURATED STAYS</span>
              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 36,
                  color: '#fff'
                }}
              >
                Hotels Near Top Events
              </h2>
            </div>
            <Link to="/hotels" className="btn btn-outline">
              Explore All 22 Stays →
            </Link>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: 24
            }}
          >
            {featuredHotels.map((h) => (
              <div
                key={h.id}
                style={{
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: 14,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column'
                }}
              >
                <div style={{ position: 'relative', height: 180 }}>
                  <img
                    src={h.image}
                    alt={h.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                  <span className="hotel-type-tag">{h.type}</span>
                  <div className="hotel-rating-badge">★ {h.rating}</div>
                </div>
                <div
                  style={{
                    padding: 20,
                    display: 'flex',
                    flexDirection: 'column',
                    flexGrow: 1
                  }}
                >
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--muted)',
                      marginBottom: 6
                    }}
                  >
                    📍 {h.location}
                  </div>
                  <h3
                    style={{
                      color: '#fff',
                      fontSize: 18,
                      marginBottom: 14
                    }}
                  >
                    {h.name}
                  </h3>
                  <div
                    style={{
                      marginTop: 'auto',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <span
                        style={{
                          fontSize: 20,
                          fontWeight: 700,
                          color: 'var(--accent)'
                        }}
                      >
                        ₹{h.price.toLocaleString()}
                      </span>
                      <span
                        style={{
                          fontSize: 12,
                          color: 'var(--muted)'
                        }}
                      >
                        {' '}
                        / night
                      </span>
                    </div>
                    <Link
                      to={`/hotels/${h.id}`}
                      className="btn btn-sm btn-outline"
                    >
                      View Stay →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ TESTIMONIALS & COMMUNITY ============ */}
      <section
        className="section"
        style={{
          borderTop: '1px solid var(--border)',
          paddingTop: 60
        }}
      >
        <div
          className="section-title"
          style={{ textAlign: 'center', marginBottom: 40 }}
        >
          <span className="idx">COMMUNITY VOICES</span>
          <h2>Loved by students &amp; attendees</h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 24
          }}
        >
          <div
            style={{
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 14,
              padding: 24
            }}
          >
            <div
              style={{
                color: 'var(--accent)',
                fontSize: 18,
                marginBottom: 12
              }}
            >
              ★★★★★
            </div>
            <p
              style={{
                color: 'var(--text)',
                fontSize: 14,
                lineHeight: 1.6,
                marginBottom: 16
              }}
            >
              "NEXUS made booking our band's tech-fest concert passes and locking
              down our group hotel stay near Chandigarh so smooth!"
            </p>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>
              <strong>Devansh Rana</strong> · 3rd Year CSE, Vibin'Z Society
            </div>
          </div>

          <div
            style={{
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 14,
              padding: 24
            }}
          >
            <div
              style={{
                color: 'var(--accent)',
                fontSize: 18,
                marginBottom: 12
              }}
            >
              ★★★★★
            </div>
            <p
              style={{
                color: 'var(--text)',
                fontSize: 14,
                lineHeight: 1.6,
                marginBottom: 16
              }}
            >
              "The single sign-on campus portal ensures only authentic students
              get passes for closed campus hackathons and labs."
            </p>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>
              <strong>Ananya Joshi</strong> · Student Activity Coordinator
            </div>
          </div>

          <div
            style={{
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 14,
              padding: 24
            }}
          >
            <div
              style={{
                color: 'var(--accent)',
                fontSize: 18,
                marginBottom: 12
              }}
            >
              ★★★★★
            </div>
            <p
              style={{
                color: 'var(--text)',
                fontSize: 14,
                lineHeight: 1.6,
                marginBottom: 16
              }}
            >
              "No more juggling between third-party hotel sites. Finding hotel
              recommendations directly on the concert page is awesome."
            </p>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>
              <strong>Rohan Gupta</strong> · Music Fest Delegate, Delhi
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
