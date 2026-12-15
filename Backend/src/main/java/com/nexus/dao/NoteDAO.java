package com.nexus.dao;

import com.nexus.db.DBConnection;
import com.nexus.model.EventNote;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

/**
 * NoteDAO - Pure JDBC CRUD for personal event memos & reminders.
 */
public class NoteDAO {

    public List<EventNote> getNotesByUserId(int userId) throws SQLException {
        List<EventNote> notes = new ArrayList<>();
        String sql = "SELECT * FROM event_notes WHERE user_id = ? ORDER BY created_at DESC, id DESC";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, userId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    EventNote n = new EventNote();
                    n.id = rs.getInt("id");
                    n.userId = rs.getInt("user_id");
                    n.title = rs.getString("title");
                    n.content = rs.getString("content");
                    n.category = rs.getString("category");
                    n.date = rs.getString("note_date");
                    notes.add(n);
                }
            }
        }
        return notes;
    }

    public EventNote addNote(EventNote n) throws SQLException {
        if (n.userId <= 0) n.userId = 1;
        if (n.category == null || n.category.isEmpty()) n.category = "General";
        if (n.date == null || n.date.isEmpty()) n.date = "Today";

        String sql = "INSERT INTO event_notes (user_id, title, content, category, note_date) VALUES (?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, PreparedStatement.RETURN_GENERATED_KEYS)) {
            ps.setInt(1, n.userId);
            ps.setString(2, n.title);
            ps.setString(3, n.content);
            ps.setString(4, n.category);
            ps.setString(5, n.date);
            ps.executeUpdate();

            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) {
                    n.id = keys.getInt(1);
                }
            }
        }
        return n;
    }

    public boolean deleteNote(int noteId) throws SQLException {
        String sql = "DELETE FROM event_notes WHERE id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, noteId);
            return ps.executeUpdate() > 0;
        }
    }
}
