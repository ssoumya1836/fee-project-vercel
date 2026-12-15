import React, { useState } from 'react';

/**
 * ClubCard Component
 * Displays club profile, source badge (OSA / OSL),
 * active ongoing event, and past events count.
 */
export default function ClubCard({ club, sourceLabel }) {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <article className="club-card">
      <div className="club-image">
        {club.image && !imageFailed ? (
          <img src={club.image} alt={club.name} loading="lazy" onError={() => setImageFailed(true)} />
        ) : (
          <div style={{ height: '100%', display: 'grid', placeItems: 'center', fontSize: 36, fontWeight: 700, color: 'var(--muted)' }}>
            {(club.name || '?').charAt(0)}
          </div>
        )}
        <span className="club-cat">{club.category}</span>
        <span className="club-src">{sourceLabel || club.src || 'CLUB'}</span>
      </div>

      <div className="club-body">
        <h3>{club.name}</h3>
        <p className="club-desc">{club.desc}</p>

        {club.activeEvent && (
          <div
            style={{
              background: 'rgba(232, 90, 44, 0.1)',
              border: '1px solid rgba(232, 90, 44, 0.3)',
              borderRadius: 6,
              padding: '6px 10px',
              fontSize: 11,
              color: 'var(--accent)',
              marginBottom: 10
            }}
          >
            🔥 <strong>Live Workshop:</strong> {club.activeEvent}
          </div>
        )}

        <div className="club-foot">
          <span>👥 {club.members} active members</span>
          {club.pastEventsCount ? (
            <span style={{ fontSize: 11, color: 'var(--muted)' }}>
              🏛️ {club.pastEventsCount} past events
            </span>
          ) : (
            <span style={{ color: 'var(--accent)', fontWeight: 600 }}>
              Explore →
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
