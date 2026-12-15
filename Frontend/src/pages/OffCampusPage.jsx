import React, { useState, useMemo } from 'react';
import EventCard from '../components/events/EventCard';
import SearchBar from '../components/common/SearchBar';
import TicketBookingModal from '../components/events/TicketBookingModal';
import { useDebounce } from '../hooks/useDebounce';
import { useSavedEvents } from '../context/SavedEventsContext';
import { classifyEventStatus } from '../utils/eventDateUtils';

const OFF_CATEGORIES = [
  'all',
  'Cultural',
  'Technology',
  'Festival',
  'Competition'
];

export default function OffCampusPage() {
  const { allEvents } = useSavedEvents();
  const [timeFilter, setTimeFilter] = useState('upcoming'); // 'upcoming' | 'past' | 'all'
  const [selectedCat, setSelectedCat] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 300);

  const [activeBookingEvent, setActiveBookingEvent] = useState(null);

  const offCampusEvents = useMemo(
    () => allEvents.filter((e) => e.locationType === 'off-campus'),
    [allEvents]
  );

  const upcomingEvents = useMemo(
    () =>
      offCampusEvents
        .filter((e) => {
          const st = classifyEventStatus(e);
          return st === 'upcoming' || st === 'ongoing';
        })
        .sort((a, b) => (a.startAt || '').localeCompare(b.startAt || '')),
    [offCampusEvents]
  );

  const pastEvents = useMemo(
    () =>
      offCampusEvents
        .filter((e) => classifyEventStatus(e) === 'past')
        .sort((a, b) => (b.startAt || '').localeCompare(a.startAt || '')),
    [offCampusEvents]
  );

  const matchesFilters = (e) => {
    const matchCat = selectedCat === 'all' || e.category === selectedCat;
    const q = debouncedSearch.toLowerCase().trim();
    const matchSearch =
      !q ||
      (e.title || '').toLowerCase().includes(q) ||
      (e.venue || '').toLowerCase().includes(q) ||
      (e.city || '').toLowerCase().includes(q) ||
      (e.club || '').toLowerCase().includes(q);
    return matchCat && matchSearch;
  };

  const filteredUpcomingEvents = useMemo(
    () => upcomingEvents.filter(matchesFilters),
    [upcomingEvents, selectedCat, debouncedSearch]
  );

  const filteredPastEvents = useMemo(
    () => pastEvents.filter(matchesFilters),
    [pastEvents, selectedCat, debouncedSearch]
  );

  return (
    <div style={{ minHeight: '85vh', paddingBottom: 80 }}>
      <header className="page-head">
        <div className="eyebrow">02 — OFF CAMPUS PORTAL</div>
        <h1>
          Everything <em>Beyond the Gates</em>
        </h1>
        <p>
          Verified inter-college festivals, technical fests, and cultural summits across India
          (December 2026 – February 2027) with nearby partner stays.
        </p>
      </header>

      <section className="section" aria-label="Off-Campus Events">
        {/* UPCOMING / PAST / ALL TABS */}
        <div className="filters" role="tablist" aria-label="Off-Campus Timeline Filter" style={{ marginBottom: 16 }}>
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

        <SearchBar
          value={searchInput}
          onChange={setSearchInput}
          placeholder="🔍 Search fests by name, institute, or city (Mumbai, Kanpur, Delhi, Guwahati, Vellore, Coimbatore, Mohali)..."
        />

        <div className="filters" role="tablist" aria-label="Off-Campus Categories">
          {OFF_CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`chip ${selectedCat === cat ? 'active' : ''}`}
              onClick={() => setSelectedCat(cat)}
              role="tab"
              aria-selected={selectedCat === cat}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}
        </div>

        {(timeFilter === 'upcoming' || timeFilter === 'all') && (
          <div style={{ marginTop: 24, marginBottom: 48 }}>
            <div className="section-title">
              <span className="idx">01 / Upcoming College Festivals</span>
              <h2>Upcoming &amp; Ongoing</h2>
              <span className="count">{filteredUpcomingEvents.length} events</span>
            </div>

            {filteredUpcomingEvents.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '60px 20px',
                  color: 'var(--muted)',
                  border: '1px dashed var(--border)',
                  borderRadius: 12,
                  background: 'var(--card)'
                }}
              >
                <div style={{ fontSize: 32, marginBottom: 8 }}>🏙️</div>
                <h3>No upcoming off-campus events match your query</h3>
                <button
                  className="btn btn-sm btn-outline"
                  onClick={() => {
                    setSelectedCat('all');
                    setSearchInput('');
                  }}
                  style={{ marginTop: 14 }}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="events-grid">
                {filteredUpcomingEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onQuickBook={(ev) => setActiveBookingEvent(ev)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {(timeFilter === 'past' || timeFilter === 'all') && (
          <div
            style={{
              borderTop: timeFilter === 'all' ? '1px solid var(--border)' : 'none',
              paddingTop: timeFilter === 'all' ? 40 : 12
            }}
          >
            <div className="section-title">
              <span className="idx">02 / Archive</span>
              <h2>Past Off-Campus Events</h2>
              <span className="count">{filteredPastEvents.length} events</span>
            </div>

            {filteredPastEvents.length === 0 ? (
              <div style={{ color: 'var(--muted)', fontSize: 14, padding: '20px 0' }}>
                No completed off-campus events in the current registry.
              </div>
            ) : (
              <div className="events-grid">
                {filteredPastEvents.map((event) => (
                  <EventCard key={event.id} event={event} onQuickBook={() => {}} />
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {activeBookingEvent && (
        <TicketBookingModal
          event={activeBookingEvent}
          isOpen={Boolean(activeBookingEvent)}
          onClose={() => setActiveBookingEvent(null)}
        />
      )}
    </div>
  );
}
