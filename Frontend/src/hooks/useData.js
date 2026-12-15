

import { useState, useEffect } from 'react';
import { api } from '../services/api';

export default function useData(url) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        let result;
        if (url === '/api/hotels') {
          // Supabase first, static JSON as a fallback
          try {
            result = await api.getHotels();
          } catch {
            const response = await fetch('/data/hotels.json', { signal: controller.signal });
            if (!response.ok) throw new Error(`Failed to load hotels (HTTP ${response.status})`);
            result = await response.json();
          }
        } else if (url === '/api/events') {
          result = await api.getEvents();
        } else if (url === '/api/clubs') {
          result = await api.getClubs();
        } else {
          const response = await fetch(url, { signal: controller.signal });
          if (!response.ok) {
            throw new Error(`Failed to load data from ${url} (HTTP ${response.status})`);
          }
          result = await response.json();
        }

        if (isMounted) {
          setData(result);
        }
      } catch (err) {
        if (err.name !== 'AbortError' && isMounted) {
          setError(err.message || 'Unknown network error');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [url]);

  return { data, loading, error, setData };
}
