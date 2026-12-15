import React from 'react';
import { Link } from 'react-router-dom';
import { useSavedEvents } from '../../context/SavedEventsContext';
import { classifyEventStatus } from '../../utils/eventDateUtils';

/**
 * EventCard Component
 * Displays verified event image (or clean placeholder), Asia/Kolkata date/time,
 * registration status, and quick reservation action.
 */
export default function EventCard({ event, onQuickBook }) {
  const { isBookmarked, toggleBookmark } = useSavedEvents();
  const bookmarked = isBookmarked(event.id);

  const timeStatus = classifyEventStatus(event);
  const isDone = timeStatus === 'past' || event.status === 'done';
  const isLive = timeStatus === 'ongoing';

  const hasCapacity = event.total !== null && event.total !== undefined && event.total > 0;
  const pct = hasCapacity && event.registered !== null && event.registered !== undefined
    ? Math.min((event.registered / event.total) * 100, 100)
    : 0;

  const statusColor = isDone
    ? 'green'
    : event.status === 'full'
    ? 'red'
    : event.status === 'almost-full'
    ? 'yellow'
    : 'green';

  const leftText = isDone
    ? 'Ended'
    : event.status === 'full'
    ? 'Fully booked'
    : event.left !== null && event.left !== undefined
    ? `${event.left} left`
    : (isLive ? 'Ongoing' : 'Upcoming');

  const timeDisplay =
    event.startTime && event.endTime
      ? `${event.startTime} – ${event.endTime}`
      : (event.startTime || event.time || 'Time TBA');

  const dateDisplay =
    event.endDate && event.endDate !== event.startDate
      ? `${event.date} (Ends ${event.endDate})`
      : event.date;

  const handleBookmarkClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleBookmark(event.id);
  };

  const handleBookClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onQuickBook(event);
  };

  return (
    <article
      className="event-card"
      aria-labelledby={`event-title-${event.id}`}
      style={{ opacity: isDone ? 0.82 : 1 }}
    >
      <Link
        to={`/events/${event.slug || event.id}`}
        style={{
          textDecoration: 'none',
          color: 'inherit',
          display: 'flex',
          flexDirection: 'column',
          height: '100%'
        }}
      >
        <div className="card-image">
          {event.image ? (
            <img src={event.image} alt={event.title} loading="lazy" />
          ) : (
            <div
              style={{
                width: '100%',
                height: '100%',
                background: 'linear-gradient(135deg, #1b1726 0%, #2b1d2e 50%, #16141c 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 20,
                textAlign: 'center'
              }}
            >
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)', letterSpacing: 1 }}>
                {event.club}
              </span>
            </div>
          )}

          <div className="date-badge">
            <div className="day">{event.day}</div>
            <span className="month">{event.month}</span>
          </div>

          <span className="cat-tag">{event.category}</span>

          {isLive && !isDone && (
            <span className="live-tag" role="status">
              Ongoing
            </span>
          )}

          {isDone && (
            <span
              style={{
                position: 'absolute',
                top: 14,
                right: 14,
                background: 'rgba(0, 0, 0, 0.85)',
                color: 'var(--green)',
                fontSize: 10,
                fontFamily: 'var(--font-mono)',
                fontWeight: 700,
                padding: '4px 8px',
                borderRadius: 4,
                border: '1px solid rgba(74, 222, 128, 0.4)'
              }}
            >
              ✓ PAST
            </span>
          )}

          <button
            onClick={handleBookmarkClick}
            aria-label={bookmarked ? 'Remove bookmark' : 'Save bookmark'}
            style={{
              position: 'absolute',
              bottom: 14,
              right: 14,
              background: 'rgba(8, 9, 13, 0.85)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '50%',
              width: 34,
              height: 34,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: bookmarked ? 'var(--accent)' : '#fff',
              zIndex: 3
            }}
          >
            {bookmarked ? '★' : '☆'}
          </button>
        </div>

        <div className="card-body">
          <div className="host-row">
            <span className="host-logo">{(event.club || 'C').charAt(0)}</span>
            <span
              style={{
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              {event.club}
            </span>
            <span className="src-tag">
              {event.src || (event.locationType === 'on-campus' ? 'OSL' : 'EXT')}
            </span>
          </div>

          <h3 id={`event-title-${event.id}`}>{event.title}</h3>

          <div className="meta">
            📅 {dateDisplay} · ⏰ {timeDisplay}
          </div>
          <div className="meta">📍 {event.venue}</div>
          {(event.registrationStatus || event.price) && (
            <div className="meta">🎟️ {event.registrationStatus || event.price}</div>
          )}

          <div className="card-foot">
            {event.registered !== null && event.registered !== undefined ? (
              <span>👥 {event.registered} {isDone ? 'went' : 'going'}</span>
            ) : (
              <span>🌐 {event.city || 'Official Listing'}</span>
            )}

            <span
              style={{
                color: isDone ? 'var(--green)' : `var(--${statusColor})`,
                fontWeight: 600
              }}
            >
              {leftText}
            </span>
          </div>

          {hasCapacity && !isDone && (
            <div className="progress" aria-hidden="true">
              <div
                className={`fill ${statusColor}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          )}

          <div
            style={{
              marginTop: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 8
            }}
          >
            {!isDone ? (
              <button
                className="btn btn-sm btn-accent-subtle"
                onClick={handleBookClick}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                {event.priceAmount === 0 ? 'Reserve / Register →' : 'Book Tickets →'}
              </button>
            ) : (
              <div
                style={{
                  textAlign: 'center',
                  fontSize: 12,
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--muted)',
                  padding: '6px'
                }}
              >
                Completed Event
              </div>
            )}

            {event.locationType === 'off-campus' && event.city && (
              <Link
                to={`/hotels?search=${encodeURIComponent(
                  event.city.split(',')[0].trim()
                )}`}
                onClick={(e) => e.stopPropagation()}
                className="hotel-card-cta"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  width: '100%',
                  padding: '7px 12px',
                  borderRadius: 8,
                  border: '1px solid var(--border-accent)',
                  background: 'var(--accent-subtle)',
                  color: 'var(--accent)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  textDecoration: 'none'
                }}
              >
                🏨 Partner Stays in {event.city.split(',')[0]} →
              </Link>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
