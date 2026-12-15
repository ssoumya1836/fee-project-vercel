package com.nexus.dao;

import com.nexus.db.DBConnection;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

/**
 * BookmarkDAO - Pure JDBC CRUD for user event bookmarks and hotel favorites.
 */
public class BookmarkDAO {

    private final EventDAO eventDAO = new EventDAO();

    public List<Integer> getEventBookmarks(int userId) throws SQLException {
        List<Integer> ids = new ArrayList<>();
        String sql = "SELECT event_id FROM user_event_bookmarks WHERE user_id = ? ORDER BY created_at DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, userId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    ids.add(rs.getInt("event_id"));
                }
            }
        }
        return ids;
    }

    public List<Integer> toggleEventBookmark(int userId, String eventIdentifier) throws SQLException {
        try (Connection conn = DBConnection.getConnection()) {
            int eventId = eventDAO.resolveNumericEventId(conn, eventIdentifier);
            String checkSql = "SELECT 1 FROM user_event_bookmarks WHERE user_id = ? AND event_id = ?";
            boolean exists;
            try (PreparedStatement cps = conn.prepareStatement(checkSql)) {
                cps.setInt(1, userId);
                cps.setInt(2, eventId);
                try (ResultSet rs = cps.executeQuery()) {
                    exists = rs.next();
                }
            }
            if (exists) {
                try (PreparedStatement dps = conn.prepareStatement("DELETE FROM user_event_bookmarks WHERE user_id = ? AND event_id = ?")) {
                    dps.setInt(1, userId);
                    dps.setInt(2, eventId);
                    dps.executeUpdate();
                }
            } else {
                try (PreparedStatement ips = conn.prepareStatement("INSERT IGNORE INTO user_event_bookmarks (user_id, event_id) VALUES (?, ?)")) {
                    ips.setInt(1, userId);
                    ips.setInt(2, eventId);
                    ips.executeUpdate();
                }
            }
        }
        return getEventBookmarks(userId);
    }

    public List<Integer> getHotelFavorites(int userId) throws SQLException {
        List<Integer> ids = new ArrayList<>();
        String sql = "SELECT hotel_id FROM user_hotel_favorites WHERE user_id = ? ORDER BY created_at DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, userId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    ids.add(rs.getInt("hotel_id"));
                }
            }
        }
        return ids;
    }

    public List<Integer> toggleHotelFavorite(int userId, int hotelId) throws SQLException {
        try (Connection conn = DBConnection.getConnection()) {
            String checkSql = "SELECT 1 FROM user_hotel_favorites WHERE user_id = ? AND hotel_id = ?";
            boolean exists;
            try (PreparedStatement cps = conn.prepareStatement(checkSql)) {
                cps.setInt(1, userId);
                cps.setInt(2, hotelId);
                try (ResultSet rs = cps.executeQuery()) {
                    exists = rs.next();
                }
            }
            if (exists) {
                try (PreparedStatement dps = conn.prepareStatement("DELETE FROM user_hotel_favorites WHERE user_id = ? AND hotel_id = ?")) {
                    dps.setInt(1, userId);
                    dps.setInt(2, hotelId);
                    dps.executeUpdate();
                }
            } else {
                try (PreparedStatement ips = conn.prepareStatement("INSERT IGNORE INTO user_hotel_favorites (user_id, hotel_id) VALUES (?, ?)")) {
                    ips.setInt(1, userId);
                    ips.setInt(2, hotelId);
                    ips.executeUpdate();
                }
            }
        }
        return getHotelFavorites(userId);
    }
}
