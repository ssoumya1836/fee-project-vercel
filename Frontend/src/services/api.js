/**
 * API Service Client for NEXUS — Supabase edition.
 * Same method names as the old Java/JDBC client, so contexts and pages keep working.
 * Security is enforced by Postgres (RLS + RPC functions), not by this file.
 */
import { supabase } from '../lib/supabaseClient';
import { mapEvent, mapClub } from './mappers';

// ---------- helpers ----------

const camel = (s) => s.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());

// snake_case DB columns -> camelCase keys (shallow)
const camelize = (row) =>
  row && typeof row === 'object' && !Array.isArray(row)
    ? Object.fromEntries(Object.entries(row).map(([k, v]) => [camel(k), v]))
    : row;

const numericIfPossible = (v) =>
  v !== null && v !== '' && !Number.isNaN(Number(v)) ? Number(v) : v;

function toError(error) {
  const msg = error?.message || 'Request failed';
  let friendly = msg;
  if (/invalid login credentials/i.test(msg)) friendly = 'Invalid roll number / email or password.';
  else if (/email not confirmed/i.test(msg)) friendly = 'Please confirm your email first, then log in.';
  else if (/already registered/i.test(msg)) friendly = 'An account with this email already exists.';
  else if (error?.code === '23505') friendly = 'That roll number or email is already registered.';
  else if (/database error saving new user/i.test(msg))
    friendly = 'Could not create the account (roll number or email may already be used).';
  const e = new Error(friendly);
  e.code = error?.code;
  return e;
}

function unwrap({ data, error }) {
  if (error) throw toError(error);
  return data;
}

async function requireSession() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error('Please log in first.');
  return data.session;
}

const profileToUser = (p) =>
  p && {
    id: p.id,
    name: p.full_name || p.email,
    fullName: p.full_name || p.email,
    rollNo: p.roll_no,
    email: p.email,
    department: p.department,
    year: p.academic_year,
    role: p.role,
    isUniversityMember: Boolean(p.is_university_member),
  };

async function fetchProfile(userId) {
  const row = unwrap(await supabase.from('profiles').select('*').eq('id', userId).single());
  return profileToUser(row);
}

// roll number -> email (email logins pass straight through)
async function resolveEmail(identifier) {
  const id = String(identifier || '').trim();
  if (id.includes('@')) return id;
  const email = unwrap(await supabase.rpc('email_for_login', { p_identifier: id }));
  if (!email) throw new Error('Invalid roll number / email or password.');
  return email;
}

const DEMO_EMAILS = {
  student: 'demo.student@nexus-demo.app',
  faculty: 'demo.faculty@nexus-demo.app',
  guest: 'demo.guest@nexus-demo.app',
};

const fmtDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';

const hotelFromRow = (h) => h && { ...h.data, id: numericIfPossible(h.data?.id ?? h.id) };

const mapTicket = (t) => {
  const { events, ...rest } = t;
  const ev = mapEvent(events) || {};
  return {
    ...camelize(rest),
    ticketId: t.ticket_code,
    ticketCode: t.ticket_code,
    eventId: t.event_id,
    eventTitle: ev.title ?? ev.name ?? ev.eventName,
    event: ev,
    bookedAt: t.created_at,
  };
};

const mapBooking = (b) => {
  const { hotels, ...rest } = b;
  const hotel = hotelFromRow(hotels);
  return {
    ...camelize(rest),
    bookingId: b.booking_code,
    bookingCode: b.booking_code,
    hotelId: numericIfPossible(b.hotel_id),
    hotel,
    hotelName: hotel?.name,
  };
};

const mapNote = (n) => ({
  id: n.id,
  title: n.title,
  content: n.content,
  category: n.category,
  date: fmtDate(n.created_at),
  createdAt: n.created_at,
});

// ---------- API ----------

export const api = {
  getHealth: async () => {
    const { error } = await supabase.from('clubs').select('id', { head: true, count: 'exact' });
    if (error) throw toError(error);
    return { status: 'ok', backend: 'supabase' };
  },

  // Events & Clubs (public read)
  getEvents: async (params = {}) => {
    let q = supabase.from('events').select('*').order('id').range(0, 999);
    if (params.timeStatus) q = q.eq('time_status', params.timeStatus);
    if (params.locationType) q = q.eq('location_type', params.locationType);
    return unwrap(await q).map(mapEvent);
  },
  getEventById: async (idOrSlug) => {
    const key = String(idOrSlug);
    const bySlug = await supabase.from('events').select('*').eq('slug', key).maybeSingle();
    if (bySlug.data) return mapEvent(bySlug.data);
    return mapEvent(unwrap(await supabase.from('events').select('*').eq('id', key).single()));
  },
  getClubs: async () => unwrap(await supabase.from('clubs').select('*').order('name')).map(mapClub),

  // Hotels (public read)
  getHotels: async () => unwrap(await supabase.from('hotels').select('*')).map(hotelFromRow),
  getHotelById: async (id) =>
    hotelFromRow(unwrap(await supabase.from('hotels').select('*').eq('id', String(id)).single())),

  // Authentication
  login: async (identifier, password) => {
    const email = await resolveEmail(identifier);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw toError(error);
    return fetchProfile(data.user.id);
  },
  register: async (p) => {
    const { data, error } = await supabase.auth.signUp({
      email: p.email,
      password: p.password,
      options: {
        data: {
          full_name: p.fullName,
          roll_no: p.rollNo,
          department: p.department,
          academic_year: p.year,
        },
      },
    });
    if (error) throw toError(error);
    if (!data.session) {
      throw new Error('Account created! Please confirm your email, then log in.');
    }
    return fetchProfile(data.user.id);
  },
  demoLogin: async (persona = 'student') => {
    const email = DEMO_EMAILS[persona] || DEMO_EMAILS.student;
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: import.meta.env.VITE_DEMO_PASSWORD,
    });
    if (error) throw toError(error);
    return fetchProfile(data.user.id);
  },
  verifyUniversity: async (identifier, password) => {
    const user = await api.login(identifier, password);
    if (!user.isUniversityMember) {
      throw new Error('This account is not a verified university member.');
    }
    return user;
  },
  getCurrentUser: async () => {
    const { data } = await supabase.auth.getSession();
    return data.session ? fetchProfile(data.session.user.id) : null;
  },
  logout: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw toError(error);
  },

  // Tickets (booking/cancelling runs inside Postgres functions: no overbooking)
  getUserTickets: async () => {
    await requireSession();
    const rows = unwrap(
      await supabase.from('event_tickets').select('*, events(*)').order('created_at', { ascending: false })
    );
    return rows.map(mapTicket);
  },
  bookTicket: async (p) => {
    await requireSession();
    const data = unwrap(
      await supabase.rpc('book_event', {
        p_event_id: String(p.eventId ?? p.event_id),
        p_quantity: Number(p.quantity ?? 1),
        p_tier: p.tier ?? p.ticketTier ?? 'general',
        p_name: p.attendeeName ?? p.name ?? null,
        p_email: p.attendeeEmail ?? p.email ?? null,
      })
    );
    return mapTicket(data);
  },
  cancelTicket: async (ticketId) => {
    await requireSession();
    const code = String(ticketId);
    let res = await supabase.rpc('cancel_ticket', { p_ticket_code: code });
    // Older databases name the argument p_ticket_id; retry once if the function isn't found.
    if (res.error && (res.error.code === 'PGRST202' || res.error.code === '42883')) {
      res = await supabase.rpc('cancel_ticket', { p_ticket_id: code });
    }
    unwrap(res);
    return { ok: true };
  },

  // Hotel Bookings
  getUserHotelBookings: async () => {
    await requireSession();
    const rows = unwrap(
      await supabase.from('hotel_bookings').select('*, hotels(*)').order('check_in', { ascending: false })
    );
    return rows.map(mapBooking);
  },
  bookHotel: async (p) => {
    await requireSession();
    const row = unwrap(
      await supabase
        .from('hotel_bookings')
        .insert({
          hotel_id: String(p.hotelId ?? p.hotel_id),
          check_in: p.checkIn ?? p.check_in,
          check_out: p.checkOut ?? p.check_out,
          total_price: Number(p.totalPrice ?? p.total ?? 0),
        })
        .select('*, hotels(*)')
        .single()
    );
    return mapBooking(row);
  },
  cancelHotelBooking: async (bookingId) => {
    await requireSession();
    unwrap(await supabase.from('hotel_bookings').delete().eq('booking_code', String(bookingId)));
    return { ok: true };
  },

  // Bookmarks & Favorites (always the logged-in user; the first argument is ignored)
  getUserBookmarks: async () => {
    await requireSession();
    return unwrap(await supabase.from('user_event_bookmarks').select('event_id')).map((r) => r.event_id);
  },
  toggleBookmark: async (_userId, eventId) => {
    await requireSession();
    const existing = unwrap(
      await supabase.from('user_event_bookmarks').select('event_id').eq('event_id', eventId)
    );
    if (existing.length > 0) {
      unwrap(await supabase.from('user_event_bookmarks').delete().eq('event_id', eventId));
    } else {
      unwrap(await supabase.from('user_event_bookmarks').insert({ event_id: eventId }));
    }
    return api.getUserBookmarks();
  },
  getUserHotelFavorites: async () => {
    await requireSession();
    return unwrap(await supabase.from('user_hotel_favorites').select('hotel_id')).map((r) =>
      numericIfPossible(r.hotel_id)
    );
  },
  toggleHotelFavorite: async (_userId, hotelId) => {
    await requireSession();
    const id = String(hotelId);
    const existing = unwrap(
      await supabase.from('user_hotel_favorites').select('hotel_id').eq('hotel_id', id)
    );
    if (existing.length > 0) {
      unwrap(await supabase.from('user_hotel_favorites').delete().eq('hotel_id', id));
    } else {
      unwrap(await supabase.from('user_hotel_favorites').insert({ hotel_id: id }));
    }
    return api.getUserHotelFavorites();
  },

  // Event Notes
  getUserNotes: async () => {
    await requireSession();
    const rows = unwrap(await supabase.from('user_notes').select('*').order('created_at', { ascending: false }));
    return rows.map(mapNote);
  },
  addNote: async (p) => {
    await requireSession();
    const row = unwrap(
      await supabase
        .from('user_notes')
        .insert({ title: p.title, content: p.content, category: p.category || 'General' })
        .select()
        .single()
    );
    return mapNote(row);
  },
  deleteNote: async (noteId) => {
    await requireSession();
    unwrap(await supabase.from('user_notes').delete().eq('id', String(noteId)));
    return { ok: true };
  },
};