import React, { useState } from 'react';
import { useWeather } from '../../hooks/useWeather';

export default function EventWeatherWidget({ initialCity = 'Chandigarh' }) {
  const [selectedCity, setSelectedCity] = useState(initialCity);
  const { weather, loading, refetch } = useWeather(selectedCity);

  const getAdvisory = (temp, wind) => {
    if (temp > 35) return "☀️ High Heat Advisory: Stage lights will be hot. Free hydration points active.";
    if (temp < 15) return "❄️ Chilly Evening: Bring a jacket for the outdoor amphitheatre.";
    if (wind > 20) return "💨 High Wind: Large stage banners and drone cameras restricted.";
    return "✨ Perfect Weather: Ideal atmospheric conditions for open-air concerts and outdoor events!";
  };

  return (
    <div style={{
      background: 'var(--card)',
      border: '1px solid var(--border)',
      borderRadius: 14,
      padding: 24,
      marginBottom: 32
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <span className="badge badge-accent" style={{ marginBottom: 6 }}>Live Weather Radar</span>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 24, color: '#fff', margin: 0 }}>
            Event Weather Telemetry
          </h3>
        </div>

        {/* City Selector Buttons */}
        <div style={{ display: 'flex', gap: 6 }}>
          {['Chandigarh', 'New Delhi', 'Bengaluru'].map(city => (
            <button
              key={city}
              onClick={() => setSelectedCity(city)}
              className={`chip ${selectedCity === city ? 'active' : ''}`}
              style={{ fontSize: 10, padding: '6px 12px' }}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--muted)', fontSize: 13, fontFamily: 'var(--font-mono)' }}>
          Fetching meteorological telemetry for {selectedCity}...
        </div>
      ) : weather ? (
        <div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 14,
            marginBottom: 16
          }}>
            {/* Main Temperature Card */}
            <div style={{
              background: 'var(--bg-2)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: 16
            }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--muted)', textTransform: 'uppercase' }}>
                {weather.city} · {weather.isLive ? '🟢 Live Feed' : '🟡 Cached'}
              </span>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: 40, color: '#fff', lineHeight: 1.1, margin: '6px 0' }}>
                {weather.temperature}°C
              </div>
              <span style={{ fontSize: 12, color: 'var(--accent)' }}>
                {weather.condition || "Optimal Climate"}
              </span>
            </div>

            {/* Relative Humidity */}
            <div style={{
              background: 'var(--bg-2)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: 16
            }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--muted)', textTransform: 'uppercase' }}>
                💧 Humidity
              </span>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: 32, color: '#fff', margin: '6px 0' }}>
                {weather.humidity ?? 52}%
              </div>
              <span style={{ fontSize: 11, color: 'var(--muted)' }}>Atmospheric comfort</span>
            </div>

            {/* Wind Speed */}
            <div style={{
              background: 'var(--bg-2)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: 16
            }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--muted)', textTransform: 'uppercase' }}>
                💨 Wind
              </span>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: 32, color: '#fff', margin: '6px 0' }}>
                {weather.windspeed} <span style={{ fontSize: 14 }}>km/h</span>
              </div>
              <span style={{ fontSize: 11, color: 'var(--muted)' }}>Acoustic propagation</span>
            </div>
          </div>

          {/* Event Advisory */}
          <div style={{
            background: 'var(--accent-subtle)',
            border: '1px solid rgba(232, 90, 44, 0.28)',
            borderRadius: 8,
            padding: '12px 16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10
          }}>
            <span style={{ fontSize: 13, color: '#fff' }}>
              {getAdvisory(weather.temperature, weather.windspeed)}
            </span>
            <button
              onClick={refetch}
              className="btn btn-sm btn-outline"
              style={{ fontSize: 10, padding: '4px 10px' }}
            >
              🔄 Refresh
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
