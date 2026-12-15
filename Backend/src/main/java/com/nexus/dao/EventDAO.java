package com.nexus.dao;

import com.nexus.db.DBConnection;
import com.nexus.model.Event;
import com.nexus.model.Vendor;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * EventDAO - Pure JDBC Data Access Object for Events and Ecosystem Vendors.
 * Classifies events dynamically into upcoming, ongoing, or past using Asia/Kolkata timezone.
 */
public class EventDAO {

    private static final ZoneId IST = ZoneId.of("Asia/Kolkata");
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd");
    private static final DateTimeFormatter DT_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    public List<Event> getAllEvents() throws SQLException {
        return getAllEvents(null, null);
    }

    public List<Event> getAllEvents(String timeFilter, String locationTypeFilter) throws SQLException {
        List<Event> list = new ArrayList<>();
        Map<Integer, Event> byId = new HashMap<>();

        StringBuilder sql = new StringBuilder(
            "SELECT e.*, COALESCE(NULLIF(e.club_name, ''), c.name) AS resolved_club_name "
          + "FROM events e LEFT JOIN clubs c ON e.club_id = c.id "
        );
        List<String> params = new ArrayList<>();
        if (locationTypeFilter != null && !locationTypeFilter.isEmpty()) {
            sql.append("WHERE e.location_type = ? ");
            params.add(locationTypeFilter);
        }
        sql.append("ORDER BY e.start_at DESC, e.id ASC");

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql.toString())) {

            for (int i = 0; i < params.size(); i++) {
                ps.setString(i + 1, params.get(i));
            }

            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    Event ev = mapRow(rs);
                    if (matchesTimeFilter(ev, timeFilter)) {
                        list.add(ev);
                        byId.put(ev.id, ev);
                    }
                }
            }

            if (!byId.isEmpty()) {
                String vendorSql = "SELECT * FROM event_vendors ORDER BY id ASC";
                try (PreparedStatement vps = conn.prepareStatement(vendorSql);
                     ResultSet vrs = vps.executeQuery()) {
                    while (vrs.next()) {
                        Vendor v = mapVendor(vrs);
                        Event owner = byId.get(v.eventId);
                        if (owner != null) {
                            owner.vendors.add(v);
                        }
                    }
                }
            }
        }
        return list;
    }

    private boolean matchesTimeFilter(Event ev, String timeFilter) {
        if (timeFilter == null || timeFilter.isEmpty() || "all".equalsIgnoreCase(timeFilter)) {
            return true;
        }
        if ("upcoming".equalsIgnoreCase(timeFilter)) {
            return "upcoming".equals(ev.timeStatus) || "ongoing".equals(ev.timeStatus);
        }
        if ("ongoing".equalsIgnoreCase(timeFilter)) {
            return "ongoing".equals(ev.timeStatus);
        }
        if ("past".equalsIgnoreCase(timeFilter)) {
            return "past".equals(ev.timeStatus);
        }
        return true;
    }

    public Event getEventByIdOrSlug(String identifier) throws SQLException {
        if (identifier == null || identifier.trim().isEmpty()) return null;
        String clean = identifier.trim();
        boolean isNumeric = clean.matches("\\d+");

        String sql = "SELECT e.*, COALESCE(NULLIF(e.club_name, ''), c.name) AS resolved_club_name "
                   + "FROM events e "
                   + "LEFT JOIN clubs c ON e.club_id = c.id "
                   + "WHERE " + (isNumeric ? "e.id = ?" : "(e.external_key = ? OR e.slug = ?)");

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {

            if (isNumeric) {
                ps.setInt(1, Integer.parseInt(clean));
            } else {
                ps.setString(1, clean);
                ps.setString(2, clean);
            }

            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    Event ev = mapRow(rs);
                    ev.vendors = getVendorsByEventId(conn, ev.id);
                    return ev;
                }
            }
        }
        return null;
    }

    public int resolveNumericEventId(Connection conn, String identifier) throws SQLException {
        if (identifier == null || identifier.trim().isEmpty()) {
            throw new SQLException("Event identifier is required.");
        }
        String clean = identifier.trim();
        if (clean.matches("\\d+")) {
            return Integer.parseInt(clean);
        }
        String sql = "SELECT id FROM events WHERE external_key = ? OR slug = ? LIMIT 1";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, clean);
            ps.setString(2, clean);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return rs.getInt("id");
                }
            }
        }
        throw new SQLException("Event not found for identifier: " + clean);
    }

    public List<Vendor> getVendorsByEventId(Connection conn, int eventId) throws SQLException {
        List<Vendor> vendors = new ArrayList<>();
        String sql = "SELECT * FROM event_vendors WHERE event_id = ? ORDER BY id ASC";

        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, eventId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    vendors.add(mapVendor(rs));
                }
            }
        }
        return vendors;
    }

    private Vendor mapVendor(ResultSet rs) throws SQLException {
        Vendor v = new Vendor();
        v.id = rs.getInt("id");
        v.eventId = rs.getInt("event_id");
        v.name = rs.getString("name");
        v.type = rs.getString("vendor_type");
        v.location = rs.getString("location");
        v.rating = rs.getDouble("rating");
        v.distance = rs.getString("distance");
        return v;
    }

    private Integer getNullableInt(ResultSet rs, String col) throws SQLException {
        int val = rs.getInt(col);
        return rs.wasNull() ? null : val;
    }

    private Event mapRow(ResultSet rs) throws SQLException {
        Event ev = new Event();
        ev.id = rs.getInt("id");
        ev.externalKey = rs.getString("external_key");
        ev.slug = rs.getString("slug");
        ev.title = rs.getString("title");
        ev.category = rs.getString("category");
        ev.locationType = rs.getString("location_type");
        ev.clubId = getNullableInt(rs, "club_id");
        ev.clubName = rs.getString("resolved_club_name");
        if (ev.clubName == null || ev.clubName.isEmpty()) {
            ev.clubName = "on-campus".equals(ev.locationType) ? "Chitkara University" : "Partner Institution";
        }
        ev.src = rs.getString("src_tag");
        if (ev.src == null || ev.src.isEmpty()) {
            ev.src = "on-campus".equals(ev.locationType) ? "OSL" : "EXT";
        }
        ev.city = rs.getString("city");
        ev.venue = rs.getString("venue");
        ev.day = rs.getString("event_day");
        ev.month = rs.getString("event_month");
        ev.date = rs.getString("event_date_text");
        ev.time = rs.getString("event_time");

        java.sql.Date sd = rs.getDate("start_date");
        java.sql.Date ed = rs.getDate("end_date");
        LocalDateTime saObj = rs.getObject("start_at", LocalDateTime.class);
        LocalDateTime eaObj = rs.getObject("end_at", LocalDateTime.class);

        LocalDate startDateLocal = sd != null ? sd.toLocalDate() : null;
        LocalDate endDateLocal = ed != null ? ed.toLocalDate() : null;
        LocalDateTime startAtLocal = saObj != null ? saObj : (startDateLocal != null ? startDateLocal.atStartOfDay() : null);
        LocalDateTime endAtLocal = eaObj;

        ev.startDate = startDateLocal != null ? startDateLocal.format(DATE_FMT) : null;
        ev.endDate = endDateLocal != null ? endDateLocal.format(DATE_FMT) : null;
        ev.startTime = rs.getString("start_time");
        ev.endTime = rs.getString("end_time");
        ev.startAt = startAtLocal != null ? startAtLocal.format(DT_FMT) : null;
        ev.endAt = endAtLocal != null ? endAtLocal.format(DT_FMT) : null;
        ev.timezone = rs.getString("timezone");
        if (ev.timezone == null || ev.timezone.isEmpty()) ev.timezone = "Asia/Kolkata";

        ev.priceAmount = rs.getInt("price_amount");
        ev.price = rs.getString("price_label");
        ev.status = rs.getString("status");
        ev.registrationStatus = rs.getString("registration_status");
        ev.sourceUrl = rs.getString("source_url");
        ev.total = getNullableInt(rs, "total_capacity");
        ev.registered = getNullableInt(rs, "registered_count");
        ev.left = getNullableInt(rs, "spots_left");
        ev.image = rs.getString("image_url");
        ev.description = rs.getString("description");

        classifyInAsiaKolkata(ev, startDateLocal, endDateLocal, startAtLocal, endAtLocal);
        return ev;
    }

    private void classifyInAsiaKolkata(Event ev, LocalDate startDate, LocalDate endDate, LocalDateTime startAt, LocalDateTime endAt) {
        LocalDate today = LocalDate.now(IST);
        LocalDateTime now = LocalDateTime.now(IST);

        if (startDate == null) {
            ev.timeStatus = "done".equalsIgnoreCase(ev.status) ? "past" : "upcoming";
            ev.isLive = false;
            return;
        }

        // Ongoing: started and not yet ended
        if (startAt != null && !now.isBefore(startAt)) {
            if (endAt != null && !now.isAfter(endAt)) {
                ev.timeStatus = "ongoing";
                ev.isLive = true;
                return;
            }
            if (endAt == null && endDate != null && !today.isAfter(endDate)) {
                ev.timeStatus = "ongoing";
                ev.isLive = true;
                return;
            }
            if (endAt == null && endDate == null && startDate.equals(today)) {
                ev.timeStatus = "ongoing";
                ev.isLive = true;
                return;
            }
        }

        // Past: event end (or start if no end) is earlier than today / already ended
        LocalDate effectiveEnd = endDate != null ? endDate : startDate;
        if (effectiveEnd.isBefore(today) || (endAt != null && now.isAfter(endAt))) {
            ev.timeStatus = "past";
            ev.isLive = false;
            ev.status = "done";
            return;
        }

        // Upcoming: start date is today or later and hasn't started/ended
        ev.timeStatus = "upcoming";
        ev.isLive = false;
        if ("done".equalsIgnoreCase(ev.status)) {
            ev.status = (ev.left != null && ev.left == 0) ? "full" : "open";
        }
    }
}
