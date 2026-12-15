import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import EventCard from '../components/events/EventCard';
import ClubCard from '../components/events/ClubCard';
import SearchBar from '../components/common/SearchBar';
import TicketBookingModal from '../components/events/TicketBookingModal';
import EventWeatherWidget from '../components/events/EventWeatherWidget';
import { useAuth } from '../context/AuthContext';
import { useSavedEvents } from '../context/SavedEventsContext';
import { classifyEventStatus } from '../utils/eventDateUtils';

const EVENT_CATEGORIES = ['all', 'Workshop', 'Cultural', 'Social', 'Competition', 'Seminar', 'Meetup', 'Sports', 'Other'];
const PAST_PAGE_SIZE = 18;

export default function OnCampusPage() {
  const {
    user,
    isUniversityMember,
    verifyUniversityCredentials,
    demoLogin,
    logout
  } = useAuth();
  const { allEvents, clubs, eventsLoading } = useSavedEvents();

  // University gate form states
  const [rollOrEmail, setRollOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [gateError, setGateError] = useState('');

  // Event filter states
  const [timeFilter, setTimeFilter] = useState('upcoming'); // 'upcoming' | 'past' | 'all'
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [clubFilter, setClubFilter] = useState('all'); // all, OSA, OSL, NSS
  const [pastVisibleCount, setPastVisibleCount] = useState(PAST_PAGE_SIZE);

  // Active Modals
  const [activeBookingEvent, setActiveBookingEvent] = useState(null);

  const handleUniversityLogin = async (e) => {
    e.preventDefault();
    setGateError('');

    if (!rollOrEmail.trim()) {
      setGateError('Please enter your University Roll Number or email.');
      return;
    }
    if (!password.trim()) {
      setGateError('Please enter your university account password.');
      return;
    }

    try {
      await verifyUniversityCredentials(rollOrEmail, password);
    } catch (err) {
      setGateError(err.message || 'Verification failed.');
    }
  };

  const onCampusEvents = useMemo(
    () => allEvents.filter((ev) => ev.locationType === 'on-campus'),
    [allEvents]
  );

  // Classify dynamically in Asia/Kolkata: Upcoming (upcoming + ongoing) vs Past
  const upcomingEvents = useMemo(() => {
    return onCampusEvents
      .filter((ev) => {
        const st = classifyEventStatus(ev);
        return st === 'upcoming' || st === 'ongoing';
      })
      .sort((a, b) => (a.startAt || '').localeCompare(b.startAt || ''));
  }, [onCampusEvents]);

  const pastEvents = useMemo(() => {
    return onCampusEvents
      .filter((ev) => classifyEventStatus(ev) === 'past')
      .sort((a, b) => (b.startAt || '').localeCompare(a.startAt || ''));
  }, [onCampusEvents]);

  const matchesFilters = (event) => {
    const matchesCategory =
      selectedCategory === 'all' || event.category === selectedCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (event.title || '').toLowerCase().includes(q) ||
      (event.venue || '').toLowerCase().includes(q) ||
      (event.club || '').toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  };

  const filteredUpcomingEvents = useMemo(
    () => upcomingEvents.filter(matchesFilters),
    [upcomingEvents, selectedCategory, searchQuery]
  );

  const filteredPastEvents = useMemo(
    () => pastEvents.filter(matchesFilters),
    [pastEvents, selectedCategory, searchQuery]
  );

  const osaClubs = useMemo(() => clubs.filter((c) => c.src === 'OSA'), [clubs]);
  const oslClubs = useMemo(() => clubs.filter((c) => c.src === 'OSL'), [clubs]);
  const nssClubs = useMemo(() => clubs.filter((c) => c.src === 'NSS'), [clubs]);

  const filteredClubs = useMemo(() => {
    if (clubFilter === 'all') return clubs;
    return clubs.filter((c) => c.src === clubFilter);
  }, [clubs, clubFilter]);

  if (!isUniversityMember) {
    return (
      <div className="auth-page-container" id="main-content">
        <div className="auth-split-card">
          <div
            className="auth-left-banner"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=85')`
            }}
          >
            <div className="auth-banner-top">
              <div className="auth-banner-logo">
                NEXUS<span>®</span>
              </div>
              <Link to="/" className="auth-back-pill">
                Back to website ↗
              </Link>
            </div>

            <div className="auth-banner-bottom">
              <h2 className="auth-banner-tagline">
                Chitkara University
                <br />
                Campus Gatekeeper
              </h2>
            </div>
          </div>

          <div className="auth-right-panel">
            <h1 className="auth-title">Verify Student ID</h1>
            <div className="auth-subtitle">
              On-campus club activities and passes are restricted to verified students.
            </div>

            {gateError && (
              <div className="alert-box error" style={{ marginBottom: 14 }}>
                ⚠️ {gateError}
              </div>
            )}

            <form className="auth-form" onSubmit={handleUniversityLogin}>
              <div className="auth-group">
                <label className="auth-label" htmlFor="gateRoll">
                  Student Roll Number / Campus Email
                </label>
                <div className="auth-input-wrapper">
                  <input
                    id="gateRoll"
                    type="text"
                    className="auth-input"
                    value={rollOrEmail}
                    onChange={(e) => setRollOrEmail(e.target.value)}
                    placeholder="e.g. 2210990421"
                    required
                  />
                </div>
              </div>

              <div className="auth-group">
                <label className="auth-label" htmlFor="gatePassword">
                  University Account Password
                </label>
                <div className="auth-input-wrapper">
                  <input
                    id="gatePassword"
                    type="password"
                    className="auth-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password (demo: nexus123)"
                    required
                  />
                </div>
              </div>

              <button type="submit" className="auth-primary-btn">
                Unlock Campus Portal →
              </button>
            </form>

            <div className="auth-demo-bar" style={{ marginTop: 24 }}>
              <div className="auth-demo-label">Evaluator Fast Access:</div>
              <button
                type="button"
                className="auth-demo-btn"
                onClick={() => demoLogin('student')}
              >
                ⚡ 1-Click Login as Student (Aarav Mehta · 2210990421)
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="main-content" style={{ minHeight: '85vh', paddingBottom: 80 }}>
      <div
        style={{
          background: 'rgba(74, 222, 128, 0.08)',
          borderBottom: '1px solid rgba(74, 222, 128, 0.25)',
          padding: '12px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green)' }} />
          <span style={{ color: '#fff', fontWeight: 600 }}>
            {user.name} ({user.rollNo})
          </span>
          <span style={{ color: 'var(--muted)', fontSize: 12 }}>
            · {user.department} ({user.year})
          </span>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Link to="/dashboard" className="btn btn-sm btn-outline">
            Member Dashboard
          </Link>
          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={logout}
            style={{ color: 'var(--red)', borderColor: 'rgba(239, 68, 68, 0.3)' }}
          >
            Lock / Log Out
          </button>
        </div>
      </div>

      <header className="page-head">
        <div className="eyebrow">01 — CHITKARA UNIVERSITY OFFICIAL EVENTS</div>
        <h1>
          Happening <em>On Campus</em>
        </h1>
        <p>
          Verified Chitkara University OSA, OSL, and NSS events synced from chitkarau.life (Asia/Kolkata).
        </p>
      </header>

      <section className="section" aria-label="On-Campus Event Filters">
        {/* UPCOMING / PAST / ALL FILTER TABS */}
        <div className="filters" role="tablist" aria-label="Event Timeline Filter" style={{ marginBottom: 16 }}>
          <button
            className={`chip ${timeFilter === 'upcoming' ? 'active' : ''}`}
            onClick={() => setTimeFilter('upcoming')}
            role="tab"
            aria-selected={timeFilter === 'upcoming'}
          >
            Upcoming &amp; Ongoing ({filteredUpcomingEvents.length})
          </button>
          <button
            className={`chip ${timeFilter === 'past' ? 'active' : ''}`}
            onClick={() => setTimeFilter('past')}
            role="tab"
            aria-selected={timeFilter === 'past'}
          >
            Past Events ({filteredPastEvents.length})
          </button>
          <button
            className={`chip ${timeFilter === 'all' ? 'active' : ''}`}
            onClick={() => setTimeFilter('all')}
            role="tab"
            aria-selected={timeFilter === 'all'}
          >
            All ({filteredUpcomingEvents.length + filteredPastEvents.length})
          </button>
        </div>

        <EventWeatherWidget initialCity="Chandigarh" />

        <SearchBar
          value={searchQuery}
          onChange={(v) => {
            setSearchQuery(v);
            setPastVisibleCount(PAST_PAGE_SIZE);
          }}
          placeholder="🔍 Search verified Chitkara events by title, club, or venue..."
        />

        <div className="filters" role="tablist" aria-label="Event Categories">
          {EVENT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`chip ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => {
                setSelectedCategory(cat);
                setPastVisibleCount(PAST_PAGE_SIZE);
              }}
              role="tab"
              aria-selected={selectedCategory === cat}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}
        </div>

        {eventsLoading && (
          <div style={{ padding: '20px 0', color: 'var(--muted)', fontSize: 13 }}>
            Syncing verified events from MySQL JDBC backend...
          </div>
        )}

        {/* UPCOMING & ONGOING SECTION */}
        {(timeFilter === 'upcoming' || timeFilter === 'all') && (
          <div style={{ marginTop: 24, marginBottom: 48 }}>
            <div className="section-title">
              <span className="idx">01 / Upcoming &amp; Ongoing</span>
              <h2>Upcoming Events</h2>
              <span className="count">{filteredUpcomingEvents.length} events</span>
            </div>

            <div className="events-grid">
              {filteredUpcomingEvents.length > 0 ? (
                filteredUpcomingEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onQuickBook={(ev) => setActiveBookingEvent(ev)}
                  />
                ))
              ) : (
                <div className="no-results" style={{ gridColumn: '1 / -1' }}>
                  <h3>No upcoming on-campus events match your filter</h3>
                  <p>Try switching to All Categories or clearing your search query.</p>
                  <button
                    className="btn btn-sm btn-outline"
                    onClick={() => {
                      setSelectedCategory('all');
                      setSearchQuery('');
                    }}
                    style={{ marginTop: 12 }}
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PAST EVENTS SECTION */}
        {(timeFilter === 'past' || timeFilter === 'all') && (
          <div
            style={{
              borderTop: timeFilter === 'all' ? '1px solid var(--border)' : 'none',
              paddingTop: timeFilter === 'all' ? 40 : 12,
              marginBottom: 40
            }}
          >
            <div className="section-title">
              <span className="idx">02 / Completed Archive</span>
              <h2>Past Events</h2>
              <span className="count">{filteredPastEvents.length} completed events</span>
            </div>

            {filteredPastEvents.length === 0 ? (
              <div className="no-results">
                <h3>No past events match your search</h3>
              </div>
            ) : (
              <>
                <div className="events-grid">
                  {filteredPastEvents.slice(0, pastVisibleCount).map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      onQuickBook={() => {}}
                    />
                  ))}
                </div>

                {pastVisibleCount < filteredPastEvents.length && (
                  <div style={{ textAlign: 'center', marginTop: 28 }}>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => setPastVisibleCount((c) => c + PAST_PAGE_SIZE)}
                    >
                      Load More Past Events ({filteredPastEvents.length - pastVisibleCount} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </section>

      {/* CLUBS SECTION */}
      <section
        className="section"
        aria-label="University Student Clubs"
        style={{ borderTop: '1px solid var(--border)', paddingTop: 50 }}
      >
        <div className="section-title">
          <span className="idx">03 / Official Communities</span>
          <h2>Chitkara Student Clubs &amp; Societies</h2>
          <span className="count">{filteredClubs.length} clubs</span>
        </div>

        <div className="filters" style={{ marginBottom: 28 }}>
          <button className={`chip ${clubFilter === 'all' ? 'active' : ''}`} onClick={() => setClubFilter('all')}>
            All Clubs ({clubs.length})
          </button>
          <button className={`chip ${clubFilter === 'OSA' ? 'active' : ''}`} onClick={() => setClubFilter('OSA')}>
            OSA Clubs ({osaClubs.length})
          </button>
          <button className={`chip ${clubFilter === 'OSL' ? 'active' : ''}`} onClick={() => setClubFilter('OSL')}>
            OSL Clubs ({oslClubs.length})
          </button>
          <button className={`chip ${clubFilter === 'NSS' ? 'active' : ''}`} onClick={() => setClubFilter('NSS')}>
            NSS ({nssClubs.length})
          </button>
        </div>

        <div className="clubs-grid">
          {filteredClubs.map((club, idx) => (
            <ClubCard key={`${club.name}-${idx}`} club={club} />
          ))}
        </div>
      </section>

      <TicketBookingModal
        event={activeBookingEvent}
        isOpen={Boolean(activeBookingEvent)}
        onClose={() => setActiveBookingEvent(null)}
      />
    </div>
  );
}
