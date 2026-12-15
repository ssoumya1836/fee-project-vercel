import React, { createContext, useContext, useCallback, useEffect, useState } from 'react';
import {
  getEvents,
  getClubs,
  bookEvent,
  getTickets,
  cancelTicket as sbCancelTicket,
  bookHotel as sbBookHotel,
  getHotelBookings,
  cancelHotelBooking as sbCancelHotelBooking,
  getBookmarks,
  addBookmark,
  removeBookmark,
  getFavorites,
  addFavorite,
  removeFavorite,
} from '../services/supabaseApi';
import { useAuth } from './AuthContext';
import {
  allEvents as fallbackEvents,
  osaClubs as fallbackOsaClubs,
  oslClubs as fallbackOslClubs,
  nssUnits as fallbackNssUnits,
} from '../data/eventsData';

const SavedEventsContext = createContext(null);

export function SavedEventsProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id || null;

  const [allEvents, setAllEvents] = useState(fallbackEvents);
  const [clubs, setClubs] = useState([...fallbackOsaClubs, ...fallbackOslClubs, ...fallbackNssUnits]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [backendConnected, setBackendConnected] = useState(false);

  const [tickets, setTickets] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [hotelFavorites, setHotelFavorites] = useState([]);
  const [hotelBookings, setHotelBookings] = useState([]);

  const refreshEvents = useCallback(async () => {
    try {
      setEventsLoading(true);
      const [evList, clubList] = await Promise.all([
        getEvents(),
        getClubs().catch(() => null),
      ]);
      if (Array.isArray(evList) && evList.length > 0) {
        setAllEvents(evList);
        setBackendConnected(true);
      }
      if (Array.isArray(clubList) && clubList.length > 0) {
        setClubs(clubList);
      }
    } catch (err) {
      console.warn('Supabase events unavailable, using verified fallback dataset:', err.message);
      setBackendConnected(false);
    } finally {
      setEventsLoading(false);
    }
  }, []);

  const refreshUserState = useCallback(async (uid) => {
    if (!uid) return;
    try {
      const [tktList, bmList, hfList, hbList] = await Promise.all([
        getTickets(),
        getBookmarks(),
        getFavorites(),
        getHotelBookings(),
      ]);
      setTickets(Array.isArray(tktList) ? tktList : []);
      setBookmarks(
        Array.isArray(bmList) ? bmList : []
      );
      setHotelFavorites(
        Array.isArray(hfList) ? hfList.map((id) => Number(id)) : []
      );
      setHotelBookings(Array.isArray(hbList) ? hbList : []);
    } catch (err) {
      console.warn('Could not sync user bookings/bookmarks from Supabase:', err.message);
    }
  }, []);

  useEffect(() => {
    refreshEvents();
  }, [refreshEvents]);

  useEffect(() => {
    if (user?.id) {
      refreshUserState(user.id);
    } else {
      setTickets([]);
      setBookmarks([]);
      setHotelFavorites([]);
      setHotelBookings([]);
    }
  }, [user?.id, refreshUserState]);

  const bookTickets = useCallback(
    async (bookingData) => {
      const created = await bookEvent(
        bookingData.eventId ?? bookingData.event_id,
        bookingData.quantity,
        bookingData.tier ?? 'general',
        bookingData.attendeeName ?? bookingData.attendee_name ?? bookingData.name,
        bookingData.attendeeEmail ?? bookingData.attendee_email ?? bookingData.email
      );
      setTickets((prev) => [created, ...prev]);
      await refreshEvents();
      return created;
    },
    [refreshEvents]
  );

  const cancelTicket = useCallback(
    async (ticketId) => {
      await sbCancelTicket(ticketId);
      setTickets((prev) => prev.filter((t) => String(t.ticketId) !== String(ticketId)));
      await refreshEvents();
    },
    [refreshEvents]
  );

  const toggleBookmark = useCallback(
    async (eventId) => {
      if (!userId) return;
      const alreadySaved = bookmarks.some((id) => String(id) === String(eventId));
      if (alreadySaved) {
        await removeBookmark(eventId);
        setBookmarks((prev) => prev.filter((id) => String(id) !== String(eventId)));
      } else {
        await addBookmark(eventId);
        setBookmarks((prev) => [...prev, eventId]);
      }
    },
    [userId, bookmarks]
  );

  const isBookmarked = useCallback(
    (eventId) => bookmarks.some((id) => String(id) === String(eventId)),
    [bookmarks]
  );

  const toggleHotelFavorite = useCallback(
    async (hotelId) => {
      if (!userId) return;
      const numId = Number(hotelId);
      const alreadySaved = hotelFavorites.includes(numId);
      if (alreadySaved) {
        await removeFavorite(numId);
        setHotelFavorites((prev) => prev.filter((id) => id !== numId));
      } else {
        await addFavorite(numId);
        setHotelFavorites((prev) => [...prev, numId]);
      }
    },
    [userId, hotelFavorites]
  );

  const isHotelFavorite = useCallback(
    (hotelId) => hotelFavorites.includes(Number(hotelId)),
    [hotelFavorites]
  );

  const bookHotel = useCallback(
    async (reservationData) => {
      const created = await sbBookHotel(
        reservationData.hotelId ?? reservationData.hotel_id,
        reservationData.checkIn ?? reservationData.check_in,
        reservationData.checkOut ?? reservationData.check_out,
        reservationData.totalPrice ?? reservationData.total_price
      );
      setHotelBookings((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const cancelHotelBooking = useCallback(async (bookingId) => {
    await sbCancelHotelBooking(bookingId);
    setHotelBookings((prev) => prev.filter((b) => String(b.bookingId) !== String(bookingId)));
  }, []);

  return (
    <SavedEventsContext.Provider
      value={{
        tickets,
        bookmarks,
        hotelFavorites,
        hotelBookings,
        bookTickets,
        cancelTicket,
        toggleBookmark,
        isBookmarked,
        toggleHotelFavorite,
        isHotelFavorite,
        bookHotel,
        cancelHotelBooking,
        allEvents,
        clubs,
        eventsLoading,
        backendConnected,
        refreshEvents,
      }}
    >
      {children}
    </SavedEventsContext.Provider>
  );
}

export function useSavedEvents() {
  const context = useContext(SavedEventsContext);
  if (!context) {
    throw new Error('useSavedEvents must be used within SavedEventsProvider');
  }
  return context;
}