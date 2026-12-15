// =========================================================
// UTILITY: eventDateUtils
// Dynamically classifies events in Asia/Kolkata timezone:
//   - ongoing: started and not yet ended
//   - upcoming: start date is today or later (not started/ended)
//   - past: already ended / start date earlier than today
// =========================================================

const MONTH_MAP = {
  JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5,
  JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11
};

export function getAsiaKolkataTodayParts(now = new Date()) {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const parts = {};
  for (const p of fmt.formatToParts(now)) {
    if (p.type !== 'literal') parts[p.type] = p.value;
  }
  const dateStr = `${parts.year}-${parts.month}-${parts.day}`;
  const dtStr = `${dateStr} ${parts.hour === '24' ? '00' : parts.hour}:${parts.minute}:${parts.second}`;
  return { dateStr, dtStr };
}

export function parseTimeString(timeStr) {
  if (!timeStr) return null;
  const cleaned = timeStr.trim().replace(/onwards?/i, '').trim();
  const match = cleaned.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?$/i);
  if (!match) return null;

  let hours = parseInt(match[1], 10);
  const minutes = match[2] ? parseInt(match[2], 10) : 0;
  const meridiem = (match[3] || '').toUpperCase();

  if (meridiem === 'PM' && hours < 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;

  return { hours, minutes, hasMeridiem: Boolean(meridiem) };
}

function toIsoDateTimeParts(dateStr, timeStr, defaultHour = 0, defaultMin = 0) {
  if (!dateStr) return null;
  const t = parseTimeString(timeStr);
  const h = String(t ? t.hours : defaultHour).padStart(2, '0');
  const m = String(t ? t.minutes : defaultMin).padStart(2, '0');
  return `${dateStr} ${h}:${m}:00`;
}

export function getEventTimeWindow(event) {
  if (!event) return null;

  if (event.startAt || event.startDate) {
    const startDate = event.startDate || event.startAt.slice(0, 10);
    const endDate = event.endDate || null;
    const startAt = event.startAt || toIsoDateTimeParts(startDate, event.startTime, 0, 0);
    const endAt =
      event.endAt ||
      (endDate ? toIsoDateTimeParts(endDate, event.endTime, 23, 59) : null) ||
      (event.endTime ? toIsoDateTimeParts(startDate, event.endTime, 23, 59) : null);
    return {
      startDate,
      endDate,
      startAt,
      endAt,
      start: new Date(startAt.replace(' ', 'T') + '+05:30'),
      end: endAt ? new Date(endAt.replace(' ', 'T') + '+05:30') : null,
    };
  }

  if (!event.date) return null;
  const dateStr = event.date.replace(/[\u2013\u2014]/g, '-').trim();
  const singleDayMatch = dateStr.match(/[A-Za-z]+,\s*([A-Za-z]{3})\s*(\d{1,2}),\s*(\d{4})/);
  if (singleDayMatch) {
    const m = String((MONTH_MAP[singleDayMatch[1].toUpperCase()] ?? 0) + 1).padStart(2, '0');
    const d = String(parseInt(singleDayMatch[2], 10)).padStart(2, '0');
    const y = singleDayMatch[3];
    const isoDate = `${y}-${m}-${d}`;
    const startAt = toIsoDateTimeParts(isoDate, event.startTime || event.time, 0, 0);
    return {
      startDate: isoDate,
      endDate: null,
      startAt,
      endAt: null,
      start: new Date(startAt.replace(' ', 'T') + '+05:30'),
      end: null,
    };
  }
  return null;
}

/**
 * Classifies an event as 'ongoing', 'upcoming', or 'past' in Asia/Kolkata timezone.
 */
export function classifyEventStatus(event, now = new Date()) {
  if (!event) return 'past';
  const win = getEventTimeWindow(event);
  if (!win || !win.startDate) {
    if (event.timeStatus) return event.timeStatus;
    return event.status === 'done' ? 'past' : 'upcoming';
  }

  const { dateStr: todayIst, dtStr: nowIst } = getAsiaKolkataTodayParts(now);

  // Ongoing: started and not yet ended
  if (win.startAt && nowIst >= win.startAt) {
    if (win.endAt && nowIst <= win.endAt) return 'ongoing';
    if (!win.endAt && win.endDate && todayIst <= win.endDate) return 'ongoing';
    if (!win.endAt && !win.endDate && win.startDate === todayIst) return 'ongoing';
  }

  // Past: ended or start/end date earlier than today
  const effectiveEnd = win.endDate || win.startDate;
  if (effectiveEnd < todayIst || (win.endAt && nowIst > win.endAt)) {
    return 'past';
  }

  return 'upcoming';
}

export function isEventLive(event, now = new Date()) {
  return classifyEventStatus(event, now) === 'ongoing';
}

export function isEventPassed(event, now = new Date()) {
  return classifyEventStatus(event, now) === 'past';
}

export function isEventUpcoming(event, now = new Date()) {
  const status = classifyEventStatus(event, now);
  return status === 'upcoming' || status === 'ongoing';
}
