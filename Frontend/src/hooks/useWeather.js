// =========================================================
// CUSTOM HOOK: useWeather
// Demonstrates: Promises, async/await, Fetch API,
// Loading states, Error handling, and Component Lifecycle
// =========================================================

import { useState, useEffect, useCallback } from 'react';

const CITY_COORDINATES = {
  Chandigarh: { latitude: 30.7333, longitude: 76.7794 },
  "New Delhi": { latitude: 28.6139, longitude: 77.2090 },
  Bengaluru: { latitude: 12.9716, longitude: 77.5946 }
};

const FALLBACK_WEATHER = {
  Chandigarh: { temperature: 28.4, weathercode: 1, windspeed: 12.5, humidity: 55, condition: "Partly Cloudy" },
  "New Delhi": { temperature: 32.1, weathercode: 0, windspeed: 14.0, humidity: 48, condition: "Clear Sky" },
  Bengaluru: { temperature: 24.6, weathercode: 2, windspeed: 18.2, humidity: 68, condition: "Overcast / Pleasant" }
};

export function useWeather(selectedCity = "Chandigarh") {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // useCallback to memoize the fetch function
  const fetchWeatherData = useCallback(async (city) => {
    setLoading(true);
    setError(null);

    const coords = CITY_COORDINATES[city] || CITY_COORDINATES["Chandigarh"];
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude}&longitude=${coords.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m`;

    try {
      // Demonstrates Promises, async/await, and Fetch API
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Weather service returned HTTP ${response.status}`);
      }
      const data = await response.json();
      const current = data.current;

      const weatherObj = {
        city,
        temperature: current.temperature_2m,
        humidity: current.relative_humidity_2m,
        windspeed: current.wind_speed_10m,
        weathercode: current.weather_code,
        isLive: true,
        lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setWeather(weatherObj);
    } catch (err) {
      console.warn("Live weather fetch failed, utilizing cached weather data:", err.message);
      // Demonstrates resilient error recovery using fallback state
      const fallback = FALLBACK_WEATHER[city] || FALLBACK_WEATHER["Chandigarh"];
      setWeather({
        city,
        ...fallback,
        isLive: false,
        lastUpdated: "Cached forecast"
      });
      setError(null); // Keep fallback clean so UI remains functional
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWeatherData(selectedCity);
  }, [selectedCity, fetchWeatherData]);

  return { weather, loading, error, refetch: () => fetchWeatherData(selectedCity) };
}
