package com.nexus.db;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;

/**
 * DBInitializer - Ensures MySQL database, schema migrations, and verified seed data exist on startup via pure JDBC.
 * Safe for existing databases: migrates missing columns without dropping user accounts or historical bookings.
 */
public class DBInitializer {

    public static void initialize() {
        Path sqlPath = findSchemaSql();
        if (sqlPath == null) {
            System.out.println("[WARN] sql/schema.sql not found; skipping automatic schema initialization.");
            return;
        }

        try {
            // Ensure database exists first
            try (Connection serverConn = DBConnection.getServerConnection();
                 Statement stmt = serverConn.createStatement()) {
                stmt.execute("CREATE DATABASE IF NOT EXISTS " + DBConnection.getDbName()
                           + " CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
            }

            // Safely migrate existing `events` table columns if an older schema exists
            migrateEventsTableIfNeeded();

            // Execute schema.sql statements (CREATE TABLE IF NOT EXISTS + idempotent UPSERTs)
            String rawSql = Files.readString(sqlPath, StandardCharsets.UTF_8);
            String[] statements = splitSqlStatements(rawSql);

            try (Connection dbConn = DBConnection.getConnection();
                 Statement stmt = dbConn.createStatement()) {
                for (String sql : statements) {
                    String trimmed = sql.trim();
                    if (trimmed.isEmpty()) continue;
                    String upper = trimmed.toUpperCase();
                    if (upper.startsWith("CREATE DATABASE") || upper.startsWith("USE ")) {
                        continue;
                    }
                    stmt.execute(trimmed);
                }
            }

            try (Connection dbConn = DBConnection.getConnection();
                 Statement stmt = dbConn.createStatement();
                 ResultSet rs = stmt.executeQuery("SELECT COUNT(*) FROM events")) {
                if (rs.next()) {
                    System.out.println("[INFO] MySQL schema verified (" + rs.getInt(1) + " events ready in " + DBConnection.getDbName() + ").");
                }
            }
        } catch (IOException e) {
            System.err.println("[WARN] Failed to read sql/schema.sql: " + e.getMessage());
        } catch (SQLException e) {
            System.err.println("[WARN] MySQL auto-initialization skipped or failed: " + e.getMessage());
            System.err.println("[HINT] Make sure MySQL Server is running on " + DBConnection.getHost() + ":" + DBConnection.getPort()
                             + " and credentials in db.properties are correct.");
        }
    }

    private static void migrateEventsTableIfNeeded() throws SQLException {
        try (Connection conn = DBConnection.getConnection()) {
            DatabaseMetaData meta = conn.getMetaData();
            try (ResultSet tables = meta.getTables(DBConnection.getDbName(), null, "events", new String[]{"TABLE"})) {
                if (!tables.next()) {
                    return; // Fresh DB; CREATE TABLE IF NOT EXISTS will build it
                }
            }

            addColumnIfMissing(conn, meta, "events", "external_key", "VARCHAR(120) NULL");
            addColumnIfMissing(conn, meta, "events", "src_tag", "VARCHAR(20) DEFAULT 'OSL'");
            addColumnIfMissing(conn, meta, "events", "start_date", "DATE NULL");
            addColumnIfMissing(conn, meta, "events", "end_date", "DATE NULL");
            addColumnIfMissing(conn, meta, "events", "start_time", "VARCHAR(32) NULL");
            addColumnIfMissing(conn, meta, "events", "end_time", "VARCHAR(32) NULL");
            addColumnIfMissing(conn, meta, "events", "start_at", "DATETIME NULL");
            addColumnIfMissing(conn, meta, "events", "end_at", "DATETIME NULL");
            addColumnIfMissing(conn, meta, "events", "timezone", "VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata'");
            addColumnIfMissing(conn, meta, "events", "registration_status", "VARCHAR(200) NULL");
            addColumnIfMissing(conn, meta, "events", "source_url", "VARCHAR(500) NULL");

            // Ensure nullable capacity/registration fields so unverified numbers are never fabricated
            try (Statement st = conn.createStatement()) {
                st.execute("ALTER TABLE events MODIFY COLUMN total_capacity INT NULL, "
                         + "MODIFY COLUMN registered_count INT NULL, "
                         + "MODIFY COLUMN spots_left INT NULL, "
                         + "MODIFY COLUMN event_time VARCHAR(120) NULL, "
                         + "MODIFY COLUMN price_label VARCHAR(120) NULL, "
                         + "MODIFY COLUMN title VARCHAR(255) NOT NULL, "
                         + "MODIFY COLUMN venue VARCHAR(255) NOT NULL");
            } catch (SQLException ignored) {
            }
        }
    }

    private static void addColumnIfMissing(Connection conn, DatabaseMetaData meta, String table, String column, String definition) throws SQLException {
        try (ResultSet cols = meta.getColumns(DBConnection.getDbName(), null, table, column)) {
            if (!cols.next()) {
                try (Statement st = conn.createStatement()) {
                    st.execute("ALTER TABLE " + table + " ADD COLUMN " + column + " " + definition);
                    System.out.println("[MIGRATION] Added column " + table + "." + column);
                }
            }
        }
    }

    private static Path findSchemaSql() {
        String[] candidates = { "sql/schema.sql", "../sql/schema.sql" };
        for (String c : candidates) {
            Path p = Paths.get(c);
            if (Files.exists(p)) return p;
        }
        return null;
    }

    private static String[] splitSqlStatements(String rawSql) {
        StringBuilder cleaned = new StringBuilder();
        for (String line : rawSql.split("\\r?\\n")) {
            String t = line.trim();
            if (t.startsWith("--")) continue;
            cleaned.append(line).append('\n');
        }

        java.util.List<String> list = new java.util.ArrayList<>();
        StringBuilder current = new StringBuilder();
        boolean inSingleQuote = false;
        String text = cleaned.toString();

        for (int i = 0; i < text.length(); i++) {
            char ch = text.charAt(i);
            if (ch == '\'') {
                if (inSingleQuote && i + 1 < text.length() && text.charAt(i + 1) == '\'') {
                    current.append("''");
                    i++;
                    continue;
                }
                inSingleQuote = !inSingleQuote;
                current.append(ch);
            } else if (ch == '\\' && inSingleQuote && i + 1 < text.length()) {
                current.append(ch).append(text.charAt(i + 1));
                i++;
            } else if (ch == ';' && !inSingleQuote) {
                String statement = current.toString().trim();
                if (!statement.isEmpty()) {
                    list.add(statement);
                }
                current.setLength(0);
            } else {
                current.append(ch);
            }
        }
        String tail = current.toString().trim();
        if (!tail.isEmpty()) list.add(tail);

        return list.toArray(new String[0]);
    }
}
