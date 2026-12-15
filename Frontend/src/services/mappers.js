// Translates Supabase rows (snake_case columns) into the field names the UI reads.

// timestamptz -> "YYYY-MM-DD HH:mm:ss" in Asia/Kolkata (the format eventDateUtils expects)
const toIst = (value) => {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hourCycle: 'h23',
  }).format(d);
};

export const mapEvent = (r) => r && {
  id: r.id,
  slug: r.slug,
  externalKey: r.external_key,
  title: r.title,
  category: r.category,
  locationType: r.location_type,
  club: r.club_name,
  src: r.src_tag,
  city: r.city,
  venue: r.venue,
  day: r.event_day,
  month: r.event_month,
  date: r.event_date_text,
  time: r.event_time,
  startDate: r.start_date,
  endDate: r.end_date,
  startTime: r.start_time,
  endTime: r.end_time,
  startAt: toIst(r.start_at),
  endAt: toIst(r.end_at),
  timezone: r.timezone,
  priceAmount: r.price_amount,
  price: r.price_label,
  status: r.status,
  registrationStatus: r.registration_status,
  sourceUrl: r.source_url,
  total: r.total_capacity,
  registered: r.registered_count,
  left: r.spots_left,
  image: r.image_url,
  description: r.description,
  vendors: r.vendors || [],
};

export const mapClub = (r) => r && {
  id: r.id,
  slug: r.slug,
  name: r.name,
  category: r.category,
  desc: r.description,
  members: r.members_count,
  src: String(r.club_type || '').trim().toUpperCase(),
  pastEventsCount: r.past_events_count,
  activeEvent: r.active_event_title,
  image: r.image_url,
};
