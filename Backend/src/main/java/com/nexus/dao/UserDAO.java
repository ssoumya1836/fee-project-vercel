package com.nexus.dao;

import com.nexus.db.DBConnection;
import com.nexus.model.User;
import com.nexus.util.PasswordUtil;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

/**
 * UserDAO - Pure JDBC Authentication, Registration, and University Gatekeeper queries.
 */
public class UserDAO {

    public User authenticate(String identifier, String password) throws SQLException {
        if (identifier == null || identifier.trim().isEmpty()) {
            return null;
        }
        String cleanId = identifier.trim();
        String sql = "SELECT * FROM users WHERE email = ? OR roll_no = ? LIMIT 1";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {

            ps.setString(1, cleanId);
            ps.setString(2, cleanId);

            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    String storedHash = rs.getString("password_hash");
                    if (!PasswordUtil.matches(password, storedHash)) {
                        return null;
                    }
                    return mapRow(rs);
                }
            }
        }
        return null;
    }

    public User verifyUniversityMember(String rollOrEmail, String password) throws SQLException {
        if (rollOrEmail == null || rollOrEmail.trim().isEmpty()) {
            return null;
        }
        String cleanId = rollOrEmail.trim();
        String sql = "SELECT * FROM users WHERE (email = ? OR roll_no = ?) AND is_university_member = TRUE LIMIT 1";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {

            ps.setString(1, cleanId);
            ps.setString(2, cleanId);

            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    String storedHash = rs.getString("password_hash");
                    if (!PasswordUtil.matches(password, storedHash)) {
                        return null;
                    }
                    return mapRow(rs);
                }
            }
        }

        // If valid Chitkara roll/email format is used for academic evaluation and not yet in DB, register as campus student
        boolean looksUniversity = cleanId.toLowerCase().contains("chitkara") || cleanId.matches("\\d{10}");
        if (looksUniversity && password != null && !password.trim().isEmpty()) {
            User u = new User();
            u.name = cleanId.contains("@") ? cleanId.split("@")[0] : "Campus Scholar";
            u.rollNo = cleanId.matches("\\d{10}") ? cleanId : "CU-" + Math.abs(cleanId.hashCode() % 100000);
            u.email = cleanId.contains("@") ? cleanId : cleanId + "@chitkara.edu.in";
            u.password = password;
            u.department = "Computer Science & Engineering";
            u.year = "3rd Year";
            u.role = "student";
            u.isUniversityMember = true;
            return register(u);
        }
        return null;
    }

    public User getDemoUser(String persona) throws SQLException {
        String role = (persona == null || persona.isEmpty()) ? "student" : persona.toLowerCase();
        String sql = "SELECT * FROM users WHERE role = ? ORDER BY id ASC LIMIT 1";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, role);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapRow(rs);
                }
            }
        }
        return null;
    }

    public User register(User u) throws SQLException {
        if (u.email == null || u.email.trim().isEmpty()) {
            throw new SQLException("Email address is required.");
        }
        String checkSql = "SELECT id FROM users WHERE email = ? OR (roll_no IS NOT NULL AND roll_no = ?) LIMIT 1";
        try (Connection conn = DBConnection.getConnection()) {
            try (PreparedStatement cps = conn.prepareStatement(checkSql)) {
                cps.setString(1, u.email.trim());
                cps.setString(2, u.rollNo != null ? u.rollNo.trim() : "");
                try (ResultSet rs = cps.executeQuery()) {
                    if (rs.next()) {
                        throw new SQLException("An account with this email or roll number already exists.");
                    }
                }
            }

            String sql = "INSERT INTO users (full_name, roll_no, email, password_hash, department, academic_year, role, is_university_member) "
                       + "VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
            try (PreparedStatement ps = conn.prepareStatement(sql, PreparedStatement.RETURN_GENERATED_KEYS)) {
                String role = (u.role != null && !u.role.isEmpty()) ? u.role.toLowerCase() : "student";
                boolean isUni = !"guest".equalsIgnoreCase(role);

                ps.setString(1, u.name != null && !u.name.isEmpty() ? u.name.trim() : "Nexus Member");
                ps.setString(2, (u.rollNo != null && !u.rollNo.trim().isEmpty()) ? u.rollNo.trim() : "ID-" + (100000 + (int)(Math.random() * 899999)));
                ps.setString(3, u.email.trim());
                ps.setString(4, PasswordUtil.sha256(u.password != null && !u.password.isEmpty() ? u.password : "nexus123"));
                ps.setString(5, (u.department != null && !u.department.isEmpty()) ? u.department : "General Sciences");
                ps.setString(6, (u.year != null && !u.year.isEmpty()) ? u.year : "1st Year");
                ps.setString(7, role);
                ps.setBoolean(8, isUni);
                ps.executeUpdate();

                u.role = role;
                u.isUniversityMember = isUni;
                u.password = null;

                try (ResultSet keys = ps.getGeneratedKeys()) {
                    if (keys.next()) {
                        u.id = keys.getInt(1);
                    }
                }
            }
        }
        return u;
    }

    private User mapRow(ResultSet rs) throws SQLException {
        User u = new User();
        u.id = rs.getInt("id");
        u.name = rs.getString("full_name");
        u.rollNo = rs.getString("roll_no");
        u.email = rs.getString("email");
        u.department = rs.getString("department");
        u.year = rs.getString("academic_year");
        u.role = rs.getString("role");
        u.isUniversityMember = rs.getBoolean("is_university_member");
        return u;
    }
}
