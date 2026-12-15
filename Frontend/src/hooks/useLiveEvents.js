import { useState, useEffect } from 'react';
import { isEventLive } from '../utils/eventDateUtils';

/**
 * Custom hook to dynamically monitor if a single event is currently live
 * Automatically updates every 15 seconds so status flips as start/end times pass
  @param {Object} event 
  @returns {boolean} Whether the event is currently active
 */
export function useIsEventLive(event) {
  const [live, setLive] = useState(() => isEventLive(event));

  useEffect(() => {
    
    setLive(isEventLive(event));

    const intervalId = setInterval(() => {
      setLive(isEventLive(event));
    }, 15000);

    return () => clearInterval(intervalId);
  }, [event?.id, event?.date, event?.time]);

  return live;
}

/**
 * Custom hook to get an array of all currently live events from a collection
 * Updates automatically every 15 seconds
 * @param {Array<Object>} events - Array of event objects
 * @returns {Array<Object>} Array of currently live events
 */
export function useLiveEvents(events = []) {
  const [liveEvents, setLiveEvents] = useState(() => (events || []).filter(e => isEventLive(e)));

  useEffect(() => {
    const checkLive = () => {
      setLiveEvents((events || []).filter(e => isEventLive(e)));
    };

    checkLive();

    const intervalId = setInterval(checkLive, 15000);
    return () => clearInterval(intervalId);
  }, [events]);

  return liveEvents;
}
