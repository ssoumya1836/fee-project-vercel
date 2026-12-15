import { supabase } from '../lib/supabaseClient';
import { mapEvent, mapClub } from './mappers';

async function run(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

// Public data
export const getEvents = async () =>
  (await run(supabase.from('events').select('*').order('id').range(0, 999))).map(mapEvent);
export const getClubs = async () =>
  (await run(supabase.from('clubs').select('*').order('name'))).map(mapClub);
export const getHotels = async () =>
  (await run(supabase.from('hotels').select('*'))).map(r => ({ ...r.data, id: r.data.id ?? r.id }));

// Login
export const signUp = (email, password, profile) =>
  run(supabase.auth.signUp({ email, password, options: { data: profile } }));
export const signIn = (email, password) =>
  run(supabase.auth.signInWithPassword({ email, password }));
export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};
export const getProfile = (id) => run(supabase.from('profiles').select('*').eq('id', id).single());

// ---------------------------------------------------------------------------
// User data (tickets, hotel bookings, bookmarks, favourites, notes).
// These delegate to src/services/api.js so the whole app shares ONE set of table,
// column and RPC names: event_tickets.ticket_code, hotel_bookings.booking_code,
// user_notes, cancel_ticket(p_ticket_code), book_event(...).
// ---------------------------------------------------------------------------
import { api } from './api';

// Tickets (returned objects have ticketId / ticketCode / eventTitle / bookedAt)
export const bookEvent = (eventId, quantity, tier, name, email) =>
  api.bookTicket({ eventId, quantity, tier, attendeeName: name, attendeeEmail: email });
export const getTickets = () => api.getUserTickets();
export const cancelTicket = (ticketCode) => api.cancelTicket(ticketCode);

// Hotel bookings (returned objects have bookingId / bookingCode / hotel / hotelName)
export const bookHotel = (hotelId, checkIn, checkOut, totalPrice) =>
  api.bookHotel({ hotelId, checkIn, checkOut, totalPrice });
export const getHotelBookings = () => api.getUserHotelBookings();
export const cancelHotelBooking = (bookingCode) => api.cancelHotelBooking(bookingCode);

// Bookmarks & favourites (plain arrays of ids)
export const getBookmarks = () => api.getUserBookmarks();
export const addBookmark = async (eventId) => {
  const current = await api.getUserBookmarks();
  if (!current.some((id) => String(id) === String(eventId))) await api.toggleBookmark(null, eventId);
};
export const removeBookmark = async (eventId) => {
  const current = await api.getUserBookmarks();
  if (current.some((id) => String(id) === String(eventId))) await api.toggleBookmark(null, eventId);
};
export const getFavorites = () => api.getUserHotelFavorites();
export const addFavorite = async (hotelId) => {
  const current = await api.getUserHotelFavorites();
  if (!current.some((id) => String(id) === String(hotelId))) await api.toggleHotelFavorite(null, hotelId);
};
export const removeFavorite = async (hotelId) => {
  const current = await api.getUserHotelFavorites();
  if (current.some((id) => String(id) === String(hotelId))) await api.toggleHotelFavorite(null, hotelId);
};

// Notes (user_notes table: id, title, content, category, created_at)
export const getNotes = () => api.getUserNotes();
export const saveNote = (note) => api.addNote(note);
export const deleteNote = (noteId) => api.deleteNote(noteId);
