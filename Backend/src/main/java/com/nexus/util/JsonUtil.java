package com.nexus.util;

import com.nexus.model.*;

import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * JsonUtil - Lightweight JSON serializer/parser without requiring external JARs.
 */
public class JsonUtil {

    public static String escape(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\b", "\\b")
                .replace("\f", "\\f")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");
    }

    public static String jsonStrOrNull(String s) {
        return s == null ? "null" : ("\"" + escape(s) + "\"");
    }

    public static String jsonIntOrNull(Integer n) {
        return n == null ? "null" : String.valueOf(n);
    }

    public static String toJson(Event e) {
        if (e == null) return "null";
        StringBuilder sb = new StringBuilder("{");
        sb.append("\"id\":").append(e.id).append(",");
        sb.append("\"externalKey\":").append(jsonStrOrNull(e.externalKey)).append(",");
        sb.append("\"slug\":").append(jsonStrOrNull(e.slug)).append(",");
        sb.append("\"title\":").append(jsonStrOrNull(e.title)).append(",");
        sb.append("\"category\":").append(jsonStrOrNull(e.category)).append(",");
        sb.append("\"locationType\":").append(jsonStrOrNull(e.locationType)).append(",");
        sb.append("\"clubId\":").append(e.clubId != null ? e.clubId : "null").append(",");
        sb.append("\"club\":").append(jsonStrOrNull(e.clubName)).append(",");
        sb.append("\"src\":").append(jsonStrOrNull(e.src)).append(",");
        sb.append("\"city\":").append(jsonStrOrNull(e.city)).append(",");
        sb.append("\"venue\":").append(jsonStrOrNull(e.venue)).append(",");
        sb.append("\"day\":").append(jsonStrOrNull(e.day)).append(",");
        sb.append("\"month\":").append(jsonStrOrNull(e.month)).append(",");
        sb.append("\"date\":").append(jsonStrOrNull(e.date)).append(",");
        sb.append("\"time\":").append(jsonStrOrNull(e.time)).append(",");
        sb.append("\"startDate\":").append(jsonStrOrNull(e.startDate)).append(",");
        sb.append("\"endDate\":").append(jsonStrOrNull(e.endDate)).append(",");
        sb.append("\"startTime\":").append(jsonStrOrNull(e.startTime)).append(",");
        sb.append("\"endTime\":").append(jsonStrOrNull(e.endTime)).append(",");
        sb.append("\"startAt\":").append(jsonStrOrNull(e.startAt)).append(",");
        sb.append("\"endAt\":").append(jsonStrOrNull(e.endAt)).append(",");
        sb.append("\"timezone\":").append(jsonStrOrNull(e.timezone != null ? e.timezone : "Asia/Kolkata")).append(",");
        sb.append("\"timeStatus\":").append(jsonStrOrNull(e.timeStatus)).append(",");
        sb.append("\"priceAmount\":").append(e.priceAmount).append(",");
        sb.append("\"price\":").append(jsonStrOrNull(e.price)).append(",");
        sb.append("\"status\":").append(jsonStrOrNull(e.status)).append(",");
        sb.append("\"registrationStatus\":").append(jsonStrOrNull(e.registrationStatus)).append(",");
        sb.append("\"sourceUrl\":").append(jsonStrOrNull(e.sourceUrl)).append(",");
        sb.append("\"total\":").append(jsonIntOrNull(e.total)).append(",");
        sb.append("\"registered\":").append(jsonIntOrNull(e.registered)).append(",");
        sb.append("\"left\":").append(jsonIntOrNull(e.left)).append(",");
        sb.append("\"image\":").append(jsonStrOrNull(e.image)).append(",");
        sb.append("\"description\":").append(jsonStrOrNull(e.description)).append(",");
        sb.append("\"isLive\":").append(e.isLive).append(",");
        sb.append("\"vendors\":[");
        for (int i = 0; i < e.vendors.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append(toJson(e.vendors.get(i)));
        }
        sb.append("]}");
        return sb.toString();
    }

    public static String toJson(Vendor v) {
        if (v == null) return "null";
        return String.format(
            Locale.US,
            "{\"id\":%d,\"name\":\"%s\",\"type\":\"%s\",\"location\":\"%s\",\"rating\":%.1f,\"distance\":\"%s\"}",
            v.id, escape(v.name), escape(v.type), escape(v.location), v.rating, escape(v.distance)
        );
    }

    public static String toJson(Ticket t) {
        if (t == null) return "null";
        return String.format(
            Locale.US,
            "{\"id\":%d,\"ticketId\":\"%s\",\"eventId\":%d,\"eventTitle\":\"%s\",\"eventVenue\":\"%s\",\"eventDate\":\"%s\",\"userId\":%d,\"tier\":\"%s\",\"quantity\":%d,\"totalCost\":%d,\"attendeeName\":\"%s\",\"attendeeEmail\":\"%s\",\"attendeeRoll\":\"%s\",\"specialRequests\":\"%s\",\"bookedAt\":\"%s\"}",
            t.id, escape(t.ticketId), t.eventId, escape(t.eventTitle), escape(t.eventVenue), escape(t.eventDate),
            t.userId, escape(t.tier), t.quantity, t.totalCost,
            escape(t.attendeeName), escape(t.attendeeEmail), escape(t.attendeeRoll),
            escape(t.specialRequests), escape(t.bookedAt)
        );
    }

    public static String toJson(HotelBooking b) {
        if (b == null) return "null";
        return String.format(
            Locale.US,
            "{\"id\":%d,\"bookingId\":\"%s\",\"hotelId\":%d,\"userId\":%d,\"hotelName\":\"%s\",\"location\":\"%s\",\"guestName\":\"%s\",\"email\":\"%s\",\"phone\":\"%s\",\"guests\":%d,\"roomType\":\"%s\",\"checkIn\":\"%s\",\"checkOut\":\"%s\",\"nights\":%d,\"totalPrice\":%d,\"specialRequests\":\"%s\",\"bookedAt\":\"%s\"}",
            b.id, escape(b.bookingId), b.hotelId, b.userId,
            escape(b.hotelName), escape(b.location), escape(b.guestName),
            escape(b.email), escape(b.phone), b.guests, escape(b.roomType),
            escape(b.checkIn), escape(b.checkOut), b.nights, b.totalPrice,
            escape(b.specialRequests), escape(b.bookedAt)
        );
    }

    public static String toJson(EventNote n) {
        if (n == null) return "null";
        return String.format(
            Locale.US,
            "{\"id\":\"%d\",\"userId\":%d,\"title\":\"%s\",\"content\":\"%s\",\"category\":\"%s\",\"date\":\"%s\"}",
            n.id, n.userId, escape(n.title), escape(n.content), escape(n.category), escape(n.date)
        );
    }

    public static String toJson(Club c) {
        if (c == null) return "null";
        return String.format(
            Locale.US,
            "{\"id\":%d,\"slug\":\"%s\",\"name\":\"%s\",\"category\":\"%s\",\"desc\":\"%s\",\"members\":%d,\"src\":\"%s\",\"pastEventsCount\":%d,\"activeEvent\":%s,\"image\":%s}",
            c.id, escape(c.slug), escape(c.name), escape(c.category), escape(c.desc), c.members, escape(c.src), c.pastEventsCount,
            jsonStrOrNull(c.activeEvent), jsonStrOrNull(c.image)
        );
    }

    public static String toJson(Hotel h) {
        if (h == null) return "null";
        return String.format(
            Locale.US,
            "{\"id\":%d,\"name\":\"%s\",\"location\":\"%s\",\"price\":%d,\"rating\":%.1f,\"type\":\"%s\",\"image\":\"%s\"}",
            h.id, escape(h.name), escape(h.location), h.price, h.rating, escape(h.type), escape(h.image)
        );
    }

    public static String toJson(User u) {
        if (u == null) return "null";
        return String.format(
            Locale.US,
            "{\"id\":%d,\"name\":\"%s\",\"rollNo\":\"%s\",\"email\":\"%s\",\"department\":\"%s\",\"year\":\"%s\",\"role\":\"%s\",\"isUniversityMember\":%b}",
            u.id, escape(u.name), escape(u.rollNo), escape(u.email), escape(u.department), escape(u.year), escape(u.role), u.isUniversityMember
        );
    }

    public static String intListToJson(List<Integer> ids) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < ids.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append(ids.get(i));
        }
        sb.append("]");
        return sb.toString();
    }

    public static <T> String listToJson(List<T> list) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(",");
            T item = list.get(i);
            if (item instanceof Event) sb.append(toJson((Event) item));
            else if (item instanceof Ticket) sb.append(toJson((Ticket) item));
            else if (item instanceof HotelBooking) sb.append(toJson((HotelBooking) item));
            else if (item instanceof EventNote) sb.append(toJson((EventNote) item));
            else if (item instanceof Club) sb.append(toJson((Club) item));
            else if (item instanceof Hotel) sb.append(toJson((Hotel) item));
            else if (item instanceof Integer) sb.append(item);
        }
        sb.append("]");
        return sb.toString();
    }

    public static String getJsonStringField(String json, String field) {
        if (json == null || json.isEmpty()) return "";
        String strPattern = "\"" + Pattern.quote(field) + "\"\\s*:\\s*\"((?:\\\\.|[^\"\\\\])*)\"";
        Matcher m = Pattern.compile(strPattern).matcher(json);
        if (m.find()) {
            return unescape(m.group(1));
        }
        String numPattern = "\"" + Pattern.quote(field) + "\"\\s*:\\s*(-?\\d+)";
        Matcher nm = Pattern.compile(numPattern).matcher(json);
        if (nm.find()) {
            return nm.group(1);
        }
        return "";
    }

    public static int getJsonIntField(String json, String field, int def) {
        if (json == null || json.isEmpty()) return def;
        String pattern = "\"" + Pattern.quote(field) + "\"\\s*:\\s*\"?(-?\\d+)\"?";
        Matcher m = Pattern.compile(pattern).matcher(json);
        if (m.find()) {
            try {
                return Integer.parseInt(m.group(1));
            } catch (NumberFormatException ignored) {
            }
        }
        return def;
    }

    private static String unescape(String s) {
        if (s == null) return "";
        StringBuilder out = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '\\' && i + 1 < s.length()) {
                char next = s.charAt(i + 1);
                switch (next) {
                    case '"': out.append('"'); i++; break;
                    case '\\': out.append('\\'); i++; break;
                    case 'n': out.append('\n'); i++; break;
                    case 'r': out.append('\r'); i++; break;
                    case 't': out.append('\t'); i++; break;
                    case 'b': out.append('\b'); i++; break;
                    case 'f': out.append('\f'); i++; break;
                    case '/': out.append('/'); i++; break;
                    default: out.append(next); i++; break;
                }
            } else {
                out.append(c);
            }
        }
        return out.toString();
    }
}
