package com.nexus.util;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

/**
 * PasswordUtil - Built-in SHA-256 hashing utility (zero external JAR dependencies).
 */
public class PasswordUtil {

    public static String sha256(String raw) {
        if (raw == null) raw = "";
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest(raw.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder(hash.length * 2);
            for (byte b : hash) {
                String h = Integer.toHexString(0xff & b);
                if (h.length() == 1) hex.append('0');
                hex.append(h);
            }
            return hex.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 unavailable", e);
        }
    }

    public static boolean matches(String rawPassword, String storedHash) {
        if (storedHash == null || storedHash.isEmpty()) return false;
        String computed = sha256(rawPassword);
        return computed.equalsIgnoreCase(storedHash) || rawPassword.equals(storedHash);
    }
}
