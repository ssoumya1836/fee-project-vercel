package com.nexus.db;

import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.Properties;

/**
 * DBConnection - Pure JDBC Connection Manager for MySQL 8+
 * Reads settings from db.properties and environment variables (DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD).
 */
public class DBConnection {
    private static final String DEFAULT_HOST = "localhost";
    private static final String DEFAULT_PORT = "3306";
    private static final String DEFAULT_DB   = "nexus_db";
    private static final String DEFAULT_USER = "root";
    private static final String DEFAULT_PASS = "root";

    private static final Properties props = new Properties();

    static {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
            System.out.println("[INFO] MySQL JDBC Driver successfully loaded.");
        } catch (ClassNotFoundException e) {
            System.err.println("[ERROR] MySQL JDBC Driver not found in classpath! Check lib/mysql-connector-j.jar");
            e.printStackTrace();
        }

        // Load db.properties if present in working directory or parent
        String[] candidatePaths = { "db.properties", "../db.properties" };
        for (String p : candidatePaths) {
            try (InputStream in = new FileInputStream(p)) {
                props.load(in);
                System.out.println("[INFO] Loaded database configuration from " + p);
                break;
            } catch (IOException ignored) {
            }
        }
    }

    private static String resolve(String envKey, String propKey, String fallback) {
        String envVal = System.getenv(envKey);
        if (envVal != null) return envVal;
        if (props.containsKey(propKey)) {
            return props.getProperty(propKey).trim();
        }
        return fallback;
    }

    public static String getHost()     { return resolve("DB_HOST", "db.host", DEFAULT_HOST); }
    public static String getPort()     { return resolve("DB_PORT", "db.port", DEFAULT_PORT); }
    public static String getDbName()   { return resolve("DB_NAME", "db.name", DEFAULT_DB); }
    public static String getUser()     { return resolve("DB_USER", "db.user", DEFAULT_USER); }
    public static String getPassword() { return resolve("DB_PASSWORD", "db.password", DEFAULT_PASS); }

    private static Connection connectWithFallback(String jdbcUrl, String user, String pass) throws SQLException {
        try {
            return DriverManager.getConnection(jdbcUrl, user, pass);
        } catch (SQLException e) {
            if ("root".equals(pass)) {
                try {
                    return DriverManager.getConnection(jdbcUrl, user, "");
                } catch (SQLException ignored) {
                }
            }
            throw e;
        }
    }

    /**
     * Connects to the MySQL server without specifying a database (used to run CREATE DATABASE IF NOT EXISTS).
     */
    public static Connection getServerConnection() throws SQLException {
        String url = "jdbc:mysql://" + getHost() + ":" + getPort()
                   + "/?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata&characterEncoding=UTF-8";
        return connectWithFallback(url, getUser(), getPassword());
    }

    /**
     * Connects directly to the configured nexus_db database.
     */
    public static Connection getConnection() throws SQLException {
        String url = "jdbc:mysql://" + getHost() + ":" + getPort() + "/" + getDbName()
                   + "?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata&characterEncoding=UTF-8";
        return connectWithFallback(url, getUser(), getPassword());
    }
}
