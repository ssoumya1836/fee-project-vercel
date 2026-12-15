package com.nexus.dao;

import com.nexus.db.DBConnection;
import com.nexus.model.Ticket;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * TicketDAO - Atomic ACID JDBC Transactions for booking and cancelling event tickets.
 */
public class TicketDAO {

    private static final ZoneId IST = ZoneId.of("Asia/Kolkata");
    private final EventDAO eventDAO = new EventDAO();

    public Ticket bookTicket(Ticket t, String eventIdentifier) throws SQLException {
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            conn.setAutoCommit(false);

            int resolvedEventId = (t.eventId > 0)
                    ? t.eventId
                    : eventDAO.resolveNumericEventId(conn, eventIdentifier);
            t.eventId = resolvedEventId;

            String lockSql = "SELECT id, title, venue, event_date_text, status, start_date, end_date, spots_left, registered_count, total_capacity "
                           + "FROM events WHERE id = ? FOR UPDATE";

            Integer spotsLeft;
            Integer registered;
            String eventTitle;
            String eventVenue;
            String eventDate;
            String status;
            java.sql.Date startD;
            java.sql.Date endD;

            try (PreparedStatement lockStmt = conn.prepareStatement(lockSql)) {
                lockStmt.setInt(1, resolvedEventId);
                try (ResultSet rs = lockStmt.executeQuery()) {
                    if (!rs.next()) {
                        throw new SQLException("Event with ID " + resolvedEventId + " does not exist.");
                    }
                    int sl = rs.getInt("spots_left");
                    spotsLeft = rs.wasNull() ? null : sl;
                    int reg = rs.getInt("registered_count");
                    registered = rs.wasNull() ? null : reg;
                    eventTitle = rs.getString("title");
                    eventVenue = rs.getString("venue");
                    eventDate = rs.getString("event_date_text");
                    status = rs.getString("status");
                    startD = rs.getDate("start_date");
                    endD = rs.getDate("end_date");
                }
            }

            LocalDate todayIst = LocalDate.now(IST);
            LocalDate effEnd = endD != null ? endD.toLocalDate() : (startD != null ? startD.toLocalDate() : null);
            if ("done".equalsIgnoreCase(status) || (effEnd != null && effEnd.isBefore(todayIst))) {
                throw new SQLException("This event has already concluded.");
            }

            int qty = t.quantity > 0 ? t.quantity : 1;
            if (spotsLeft != null && spotsLeft < qty) {
                throw new SQLException("Insufficient spots remaining! Only " + spotsLeft + " left.");
            }

            String ticketCode = "TKT-" + (1000 + new Random().nextInt(9000));
            t.ticketId = ticketCode;
            t.eventTitle = eventTitle;
            t.eventVenue = eventVenue;
            t.eventDate = eventDate;
            t.quantity = qty;
            t.bookedAt = Instant.now().toString();

            int uid = t.userId > 0 ? t.userId : 1;
            t.userId = uid;

            String insertSql = "INSERT INTO event_tickets "
                             + "(ticket_code, event_id, user_id, tier, quantity, total_cost, attendee_name, attendee_email, attendee_roll, special_requests) "
                             + "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

            try (PreparedStatement insertStmt = conn.prepareStatement(insertSql, PreparedStatement.RETURN_GENERATED_KEYS)) {
                insertStmt.setString(1, ticketCode);
                insertStmt.setInt(2, resolvedEventId);
                insertStmt.setInt(3, uid);
                insertStmt.setString(4, t.tier != null && !t.tier.isEmpty() ? t.tier : "Standard Delegate");
                insertStmt.setInt(5, qty);
                insertStmt.setInt(6, Math.max(0, t.totalCost));
                insertStmt.setString(7, t.attendeeName);
                insertStmt.setString(8, t.attendeeEmail);
                insertStmt.setString(9, t.attendeeRoll != null ? t.attendeeRoll : "");
                insertStmt.setString(10, t.specialRequests != null ? t.specialRequests : "");
                insertStmt.executeUpdate();

                try (ResultSet generatedKeys = insertStmt.getGeneratedKeys()) {
                    if (generatedKeys.next()) {
                        t.id = generatedKeys.getInt(1);
                    }
                }
            }

            if (spotsLeft != null) {
                int newSpots = spotsLeft - qty;
                int newRegistered = (registered != null ? registered : 0) + qty;
                String newStatus = (newSpots == 0) ? "full" : (newSpots <= 5 ? "almost-full" : "open");

                String updateSql = "UPDATE events SET spots_left = ?, registered_count = ?, status = ? WHERE id = ?";
                try (PreparedStatement updateStmt = conn.prepareStatement(updateSql)) {
                    updateStmt.setInt(1, newSpots);
                    updateStmt.setInt(2, newRegistered);
                    updateStmt.setString(3, newStatus);
                    updateStmt.setInt(4, resolvedEventId);
                    updateStmt.executeUpdate();
                }
            }

            conn.commit();
            return t;
        } catch (SQLException ex) {
            if (conn != null) {
                try { conn.rollback(); } catch (SQLException rollbackEx) { rollbackEx.printStackTrace(); }
            }
            throw ex;
        } finally {
            if (conn != null) {
                try {
                    conn.setAutoCommit(true);
                    conn.close();
                } catch (SQLException ignored) {}
            }
        }
    }

    public boolean cancelTicket(String ticketCode) throws SQLException {
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            conn.setAutoCommit(false);

            String findSql = "SELECT id, event_id, quantity FROM event_tickets WHERE ticket_code = ? FOR UPDATE";
            int ticketId;
            int eventId;
            int qty;

            try (PreparedStatement ps = conn.prepareStatement(findSql)) {
                ps.setString(1, ticketCode);
                try (ResultSet rs = ps.executeQuery()) {
                    if (!rs.next()) {
                        conn.rollback();
                        return false;
                    }
                    ticketId = rs.getInt("id");
                    eventId = rs.getInt("event_id");
                    qty = rs.getInt("quantity");
                }
            }

            String lockEvent = "SELECT spots_left, registered_count, total_capacity, status FROM events WHERE id = ? FOR UPDATE";
            try (PreparedStatement eps = conn.prepareStatement(lockEvent)) {
                eps.setInt(1, eventId);
                try (ResultSet ers = eps.executeQuery()) {
                    if (ers.next() && !"done".equalsIgnoreCase(ers.getString("status"))) {
                        int spots = ers.getInt("spots_left");
                        if (!ers.wasNull()) {
                            int totalCap = ers.getInt("total_capacity");
                            boolean hasTotal = !ers.wasNull();
                            int newSpots = hasTotal ? Math.min(totalCap, spots + qty) : (spots + qty);
                            int reg = ers.getInt("registered_count");
                            int newReg = ers.wasNull() ? 0 : Math.max(0, reg - qty);
                            String newStatus = (newSpots == 0) ? "full" : (newSpots <= 5 ? "almost-full" : "open");

                            try (PreparedStatement ups = conn.prepareStatement(
                                    "UPDATE events SET spots_left = ?, registered_count = ?, status = ? WHERE id = ?")) {
                                ups.setInt(1, newSpots);
                                ups.setInt(2, newReg);
                                ups.setString(3, newStatus);
                                ups.setInt(4, eventId);
                                ups.executeUpdate();
                            }
                        }
                    }
                }
            }

            try (PreparedStatement dps = conn.prepareStatement("DELETE FROM event_tickets WHERE id = ?")) {
                dps.setInt(1, ticketId);
                dps.executeUpdate();
            }

            conn.commit();
            return true;
        } catch (SQLException ex) {
            if (conn != null) {
                try { conn.rollback(); } catch (SQLException ignored) {}
            }
            throw ex;
        } finally {
            if (conn != null) {
                try {
                    conn.setAutoCommit(true);
                    conn.close();
                } catch (SQLException ignored) {}
            }
        }
    }

    public List<Ticket> getTicketsByUserId(int userId) throws SQLException {
        List<Ticket> list = new ArrayList<>();
        String sql = "SELECT t.*, e.title AS event_title, e.venue AS event_venue, e.event_date_text AS event_date "
                   + "FROM event_tickets t "
                   + "JOIN events e ON t.event_id = e.id "
                   + "WHERE t.user_id = ? "
                   + "ORDER BY t.booked_at DESC, t.id DESC";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {

            ps.setInt(1, userId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    Ticket t = new Ticket();
                    t.id = rs.getInt("id");
                    t.ticketId = rs.getString("ticket_code");
                    t.eventId = rs.getInt("event_id");
                    t.eventTitle = rs.getString("event_title");
                    t.eventVenue = rs.getString("event_venue");
                    t.eventDate = rs.getString("event_date");
                    t.userId = rs.getInt("user_id");
                    t.tier = rs.getString("tier");
                    t.quantity = rs.getInt("quantity");
                    t.totalCost = rs.getInt("total_cost");
                    t.attendeeName = rs.getString("attendee_name");
                    t.attendeeEmail = rs.getString("attendee_email");
                    t.attendeeRoll = rs.getString("attendee_roll");
                    t.specialRequests = rs.getString("special_requests");
                    t.bookedAt = rs.getString("booked_at");
                    list.add(t);
                }
            }
        }
        return list;
    }
}
