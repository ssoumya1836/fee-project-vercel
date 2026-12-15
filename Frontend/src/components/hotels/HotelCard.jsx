
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSavedEvents } from '../../context/SavedEventsContext';

export default function HotelCard({ hotel, onQuickBook }) {
  const navigate = useNavigate();
  const { isHotelFavorite, toggleHotelFavorite } = useSavedEvents();
  const favorite = isHotelFavorite(hotel.id);

  const handleFavoriteClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleHotelFavorite(hotel.id);
  };

  const handleBookClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickBook) {
      onQuickBook(hotel);
    } else {
      navigate(`/hotels/${hotel.id}`);
    }
  };

  return (
    <article className="hotel-card" aria-labelledby={`hotel-title-${hotel.id}`}>
      <Link 
        to={`/hotels/${hotel.id}`}
        style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', height: '100%' }}
      >
        <div className="hotel-image-wrapper">
          <img 
            src={hotel.image} 
            alt={hotel.name} 
            loading="lazy" 
          />

          <span className="hotel-type-tag">
            {hotel.type || "Stay"}
          </span>

          {hotel.rating && (
            <div className="hotel-rating-badge" aria-label={`Rating: ${hotel.rating} out of 5`}>
              ★ {hotel.rating}
            </div>
          )}

          <button
            type="button"
            className="card-favorite"
            onClick={handleFavoriteClick}
            aria-label={favorite ? `Remove ${hotel.name} from saved` : `Save ${hotel.name}`}
            style={{
              position: 'absolute',
              top: 14,
              right: 14,
              background: 'rgba(10, 9, 8, 0.82)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '50%',
              width: 36,
              height: 36,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: favorite ? '#ef4444' : '#fff',
              fontSize: 18,
              transition: 'transform 0.2s',
              zIndex: 3
            }}
          >
            {favorite ? '♥' : '♡'}
          </button>
        </div>

        <div className="hotel-info">
          <div className="card-location">
            📍 {hotel.location}
          </div>

          <h3 id={`hotel-title-${hotel.id}`}>
            {hotel.name}
          </h3>

          <div className="hotel-amenities-mini">
            <span>Free Wi-Fi</span>
            <span>Breakfast</span>
            <span>AC</span>
          </div>

          <div className="card-bottom">
            <div>
              <div className="hotel-price-label">Price per night</div>
              <div className="hotel-price-val">₹{hotel.price.toLocaleString()}</div>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  navigate(`/hotels/${hotel.id}`);
                }}
              >
                Details →
              </button>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={handleBookClick}
              >
                Book
              </button>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}
