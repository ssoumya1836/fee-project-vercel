package com.nexus;

import com.nexus.dao.*;
import com.nexus.db.DBConnection;
import com.nexus.db.DBInitializer;
import com.nexus.model.*;
import com.nexus.sync.SupabaseSyncService;
import com.nexus.util.CorsHandler;
import com.nexus.util.JsonUtil;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Executors;

/**
 * NexusJdbcServer - Main REST API Server for NEXUS MERGE Platform.
 * Built exclusively with standard Java HttpServer and pure JDBC + MySQL.
 * Runs by default on http://localhost:8080
 */
public class NexusJdbcServer {

    private static final int PORT = 8080;

    private static final EventDAO eventDAO = new EventDAO();
    private static final TicketDAO ticketDAO = new TicketDAO();
    private static final UserDAO userDAO = new UserDAO();
    private static final ClubDAO clubDAO = new ClubDAO();
    private static final HotelDAO hotelDAO = new HotelDAO();
    private static final HotelBookingDAO hotelBookingDAO = new HotelBookingDAO();
    private static final BookmarkDAO bookmarkDAO = new BookmarkDAO();
    private static final NoteDAO noteDAO = new NoteDAO();

    public static void main(String[] args) throws IOException {
        DBInitializer.initialize();
        if (SupabaseSyncService.isConfigured()) {
            System.out.println("[INFO] Supabase sync status: " + SupabaseSyncService.syncEventsFromMySQL(eventDAO));
        }

        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);
        server.setExecutor(Executors.newFixedThreadPool(12));

        server.createContext("/api/health", new HealthHandler());
        server.createContext("/api/events", new EventsHandler());
        server.createContext("/api/clubs", new ClubsHandler());
        server.createContext("/api/hotels", new HotelsHandler());

        server.createContext("/api/auth/login", new LoginHandler());
        server.createContext("/api/auth/register", new RegisterHandler());
        server.createContext("/api/auth/demo", new DemoAuthHandler());
        server.createContext("/api/auth/verify-university", new VerifyUniversityHandler());

        server.createContext("/api/tickets", new TicketsHandler());
        server.createContext("/api/hotel-bookings", new HotelBookingsHandler());
        server.createContext("/api/bookmarks", new BookmarksHandler());
        server.createContext("/api/hotel-favorites", new HotelFavoritesHandler());
        server.createContext("/api/notes", new NotesHandler());
        server.createContext("/api/sync/supabase", new SupabaseSyncHandler());

        System.out.println("==================================================");
        System.out.println("[INFO] NEXUS JDBC MySQL Backend Server is Running!");
        System.out.println("[INFO] Server URL: http://localhost:" + PORT);
        System.out.println("[INFO] Health Check: http://localhost:" + PORT + "/api/health");
        System.out.println("[INFO] Events Endpoint: http://localhost:" + PORT + "/api/events");
        System.out.println("==================================================");

        server.start();
    }

    static class HealthHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (CorsHandler.handlePreflight(exchange)) return;
            boolean dbOk = false;
            String dbError = null;
            int eventCount = 0;
            try (Connection conn = DBConnection.getConnection();
                 PreparedStatement ps = conn.prepareStatement("SELECT COUNT(*) FROM events");
                 ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    eventCount = rs.getInt(1);
                }
                dbOk = true;
            } catch (Exception e) {
                dbError = e.getMessage();
            }

            String json = String.format(
                "{\"status\":\"%s\",\"database\":\"MySQL (JDBC)\",\"mysqlConnected\":%b,\"eventCount\":%d,\"timezone\":\"Asia/Kolkata\",\"supabaseConfigured\":%b%s}",
                dbOk ? "UP" : "DEGRADED",
                dbOk,
                eventCount,
                SupabaseSyncService.isConfigured(),
                dbError != null ? (",\"error\":\"" + JsonUtil.escape(dbError) + "\"") : ""
            );
            CorsHandler.sendJson(exchange, dbOk ? 200 : 503, json);
        }
    }

    static class EventsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (CorsHandler.handlePreflight(exchange)) return;
            String path = exchange.getRequestURI().getPath();
            String prefix = "/api/events";

            try {
                if (path.equals(prefix) || path.equals(prefix + "/")) {
                    Map<String, String> qp = parseQuery(exchange.getRequestURI().getRawQuery());
                    String timeStatus = qp.getOrDefault("timeStatus", qp.get("filter"));
                    String locationType = qp.get("locationType");
                    List<Event> events = eventDAO.getAllEvents(timeStatus, locationType);
                    CorsHandler.sendJson(exchange, 200, JsonUtil.listToJson(events));
                } else {
                    String identifier = path.substring(prefix.length() + 1);
                    Event event = eventDAO.getEventByIdOrSlug(identifier);
                    if (event != null) {
                        CorsHandler.sendJson(exchange, 200, JsonUtil.toJson(event));
                    } else {
                        CorsHandler.sendError(exchange, 404, "Event not found: " + identifier);
                    }
                }
            } catch (Exception e) {
                CorsHandler.sendError(exchange, 500, "Database error: " + e.getMessage());
            }
        }
    }

    static class ClubsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (CorsHandler.handlePreflight(exchange)) return;
            try {
                List<Club> clubs = clubDAO.getAllClubs();
                CorsHandler.sendJson(exchange, 200, JsonUtil.listToJson(clubs));
            } catch (Exception e) {
                CorsHandler.sendError(exchange, 500, e.getMessage());
            }
        }
    }

    static class HotelsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (CorsHandler.handlePreflight(exchange)) return;
            String path = exchange.getRequestURI().getPath();
            String prefix = "/api/hotels";

            try {
                if (path.equals(prefix) || path.equals(prefix + "/")) {
                    List<Hotel> hotels = hotelDAO.getAllHotels();
                    CorsHandler.sendJson(exchange, 200, JsonUtil.listToJson(hotels));
                } else {
                    int id = Integer.parseInt(path.substring(prefix.length() + 1));
                    Hotel hotel = hotelDAO.getHotelById(id);
                    if (hotel != null) {
                        CorsHandler.sendJson(exchange, 200, JsonUtil.toJson(hotel));
                    } else {
                        CorsHandler.sendError(exchange, 404, "Hotel not found: " + id);
                    }
                }
            } catch (NumberFormatException e) {
                CorsHandler.sendError(exchange, 400, "Invalid hotel ID.");
            } catch (Exception e) {
                CorsHandler.sendError(exchange, 500, e.getMessage());
            }
        }
    }

    static class LoginHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (CorsHandler.handlePreflight(exchange)) return;
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                CorsHandler.sendError(exchange, 405, "Method not allowed.");
                return;
            }
            String body = readRequestBody(exchange);
            String id = JsonUtil.getJsonStringField(body, "identifier");
            String pass = JsonUtil.getJsonStringField(body, "password");

            try {
                User u = userDAO.authenticate(id, pass);
                if (u != null) {
                    CorsHandler.sendJson(exchange, 200, JsonUtil.toJson(u));
                } else {
                    CorsHandler.sendError(exchange, 401, "Invalid credentials or user not found.");
                }
            } catch (Exception e) {
                CorsHandler.sendError(exchange, 500, e.getMessage());
            }
        }
    }

    static class DemoAuthHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (CorsHandler.handlePreflight(exchange)) return;
            String body = readRequestBody(exchange);
            String persona = JsonUtil.getJsonStringField(body, "persona");
            try {
                User u = userDAO.getDemoUser(persona);
                if (u != null) {
                    CorsHandler.sendJson(exchange, 200, JsonUtil.toJson(u));
                } else {
                    CorsHandler.sendError(exchange, 404, "Demo user not found.");
                }
            } catch (Exception e) {
                CorsHandler.sendError(exchange, 500, e.getMessage());
            }
        }
    }

    static class VerifyUniversityHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (CorsHandler.handlePreflight(exchange)) return;
            String body = readRequestBody(exchange);
            String id = JsonUtil.getJsonStringField(body, "identifier");
            String pass = JsonUtil.getJsonStringField(body, "password");
            try {
                User u = userDAO.verifyUniversityMember(id, pass);
                if (u != null) {
                    CorsHandler.sendJson(exchange, 200, JsonUtil.toJson(u));
                } else {
                    CorsHandler.sendError(exchange, 401, "University verification failed. Check your roll number/email and password.");
                }
            } catch (Exception e) {
                CorsHandler.sendError(exchange, 500, e.getMessage());
            }
        }
    }

    static class RegisterHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (CorsHandler.handlePreflight(exchange)) return;
            String body = readRequestBody(exchange);
            try {
                User u = new User();
                u.name = JsonUtil.getJsonStringField(body, "fullName");
                if (u.name.isEmpty()) u.name = JsonUtil.getJsonStringField(body, "name");
                u.rollNo = JsonUtil.getJsonStringField(body, "rollNo");
                u.email = JsonUtil.getJsonStringField(body, "email");
                u.password = JsonUtil.getJsonStringField(body, "password");
                u.department = JsonUtil.getJsonStringField(body, "department");
                u.year = JsonUtil.getJsonStringField(body, "year");
                u.role = JsonUtil.getJsonStringField(body, "role");

                User registered = userDAO.register(u);
                CorsHandler.sendJson(exchange, 201, JsonUtil.toJson(registered));
            } catch (Exception e) {
                CorsHandler.sendError(exchange, 400, "Registration failed: " + e.getMessage());
            }
        }
    }

    static class TicketsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (CorsHandler.handlePreflight(exchange)) return;
            String method = exchange.getRequestMethod().toUpperCase();
            String path = exchange.getRequestURI().getPath();

            try {
                if ("POST".equals(method) && path.equals("/api/tickets/book")) {
                    String body = readRequestBody(exchange);
                    Ticket t = new Ticket();
                    t.eventId = JsonUtil.getJsonIntField(body, "eventId", 0);
                    String eventKey = JsonUtil.getJsonStringField(body, "eventId");
                    if (eventKey.isEmpty()) eventKey = JsonUtil.getJsonStringField(body, "eventSlug");

                    t.userId = JsonUtil.getJsonIntField(body, "userId", 1);
                    t.quantity = JsonUtil.getJsonIntField(body, "quantity", 1);
                    t.totalCost = JsonUtil.getJsonIntField(body, "totalCost", 0);
                    t.tier = JsonUtil.getJsonStringField(body, "tier");
                    t.attendeeName = JsonUtil.getJsonStringField(body, "attendeeName");
                    t.attendeeEmail = JsonUtil.getJsonStringField(body, "attendeeEmail");
                    t.attendeeRoll = JsonUtil.getJsonStringField(body, "attendeeRoll");
                    t.specialRequests = JsonUtil.getJsonStringField(body, "specialRequests");

                    if ((t.eventId <= 0 && eventKey.isEmpty()) || t.attendeeName.isEmpty() || t.attendeeEmail.isEmpty()) {
                        CorsHandler.sendError(exchange, 400, "Validation error: eventId, attendeeName, and attendeeEmail are required.");
                        return;
                    }

                    Ticket booked = ticketDAO.bookTicket(t, eventKey);
                    CorsHandler.sendJson(exchange, 201, JsonUtil.toJson(booked));
                    return;
                }

                if ("GET".equals(method) && path.startsWith("/api/tickets/user/")) {
                    int userId = parseTrailingInt(path, "/api/tickets/user/", 1);
                    List<Ticket> tickets = ticketDAO.getTicketsByUserId(userId);
                    CorsHandler.sendJson(exchange, 200, JsonUtil.listToJson(tickets));
                    return;
                }

                if ("DELETE".equals(method) && path.startsWith("/api/tickets/")) {
                    String ticketCode = path.substring("/api/tickets/".length()).replace("cancel/", "");
                    boolean cancelled = ticketDAO.cancelTicket(ticketCode);
                    if (cancelled) {
                        CorsHandler.sendJson(exchange, 200, "{\"deleted\":true,\"ticketId\":\"" + JsonUtil.escape(ticketCode) + "\"}");
                    } else {
                        CorsHandler.sendError(exchange, 404, "Ticket not found: " + ticketCode);
                    }
                    return;
                }

                CorsHandler.sendError(exchange, 404, "Endpoint not found.");
            } catch (Exception e) {
                CorsHandler.sendError(exchange, 400, e.getMessage());
            }
        }
    }

    static class HotelBookingsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (CorsHandler.handlePreflight(exchange)) return;
            String method = exchange.getRequestMethod().toUpperCase();
            String path = exchange.getRequestURI().getPath();

            try {
                if ("POST".equals(method) && (path.equals("/api/hotel-bookings") || path.equals("/api/hotel-bookings/"))) {
                    String body = readRequestBody(exchange);
                    HotelBooking b = new HotelBooking();
                    b.hotelId = JsonUtil.getJsonIntField(body, "hotelId", 0);
                    b.userId = JsonUtil.getJsonIntField(body, "userId", 1);
                    b.hotelName = JsonUtil.getJsonStringField(body, "hotelName");
                    b.location = JsonUtil.getJsonStringField(body, "location");
                    b.guestName = JsonUtil.getJsonStringField(body, "guestName");
                    b.email = JsonUtil.getJsonStringField(body, "email");
                    b.phone = JsonUtil.getJsonStringField(body, "phone");
                    b.guests = JsonUtil.getJsonIntField(body, "guests", 1);
                    b.roomType = JsonUtil.getJsonStringField(body, "roomType");
                    b.checkIn = JsonUtil.getJsonStringField(body, "checkIn");
                    b.checkOut = JsonUtil.getJsonStringField(body, "checkOut");
                    b.nights = JsonUtil.getJsonIntField(body, "nights", 1);
                    b.totalPrice = JsonUtil.getJsonIntField(body, "totalPrice", 0);
                    b.specialRequests = JsonUtil.getJsonStringField(body, "specialRequests");

                    if (b.hotelId <= 0 || b.guestName.isEmpty() || b.email.isEmpty()) {
                        CorsHandler.sendError(exchange, 400, "hotelId, guestName, and email are required.");
                        return;
                    }
                    HotelBooking created = hotelBookingDAO.bookHotel(b);
                    CorsHandler.sendJson(exchange, 201, JsonUtil.toJson(created));
                    return;
                }

                if ("GET".equals(method) && path.startsWith("/api/hotel-bookings/user/")) {
                    int userId = parseTrailingInt(path, "/api/hotel-bookings/user/", 1);
                    List<HotelBooking> list = hotelBookingDAO.getBookingsByUserId(userId);
                    CorsHandler.sendJson(exchange, 200, JsonUtil.listToJson(list));
                    return;
                }

                if ("DELETE".equals(method) && path.startsWith("/api/hotel-bookings/")) {
                    String code = path.substring("/api/hotel-bookings/".length());
                    boolean ok = hotelBookingDAO.cancelBooking(code);
                    if (ok) {
                        CorsHandler.sendJson(exchange, 200, "{\"deleted\":true,\"bookingId\":\"" + JsonUtil.escape(code) + "\"}");
                    } else {
                        CorsHandler.sendError(exchange, 404, "Hotel booking not found: " + code);
                    }
                    return;
                }

                CorsHandler.sendError(exchange, 404, "Endpoint not found.");
            } catch (Exception e) {
                CorsHandler.sendError(exchange, 400, e.getMessage());
            }
        }
    }

    static class BookmarksHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (CorsHandler.handlePreflight(exchange)) return;
            String method = exchange.getRequestMethod().toUpperCase();
            String path = exchange.getRequestURI().getPath();

            try {
                if ("GET".equals(method) && path.startsWith("/api/bookmarks/user/")) {
                    int userId = parseTrailingInt(path, "/api/bookmarks/user/", 1);
                    CorsHandler.sendJson(exchange, 200, JsonUtil.intListToJson(bookmarkDAO.getEventBookmarks(userId)));
                    return;
                }
                if ("POST".equals(method) && path.equals("/api/bookmarks/toggle")) {
                    String body = readRequestBody(exchange);
                    int userId = JsonUtil.getJsonIntField(body, "userId", 1);
                    String eventId = JsonUtil.getJsonStringField(body, "eventId");
                    List<Integer> updated = bookmarkDAO.toggleEventBookmark(userId, eventId);
                    CorsHandler.sendJson(exchange, 200, JsonUtil.intListToJson(updated));
                    return;
                }
                CorsHandler.sendError(exchange, 404, "Endpoint not found.");
            } catch (Exception e) {
                CorsHandler.sendError(exchange, 400, e.getMessage());
            }
        }
    }

    static class HotelFavoritesHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (CorsHandler.handlePreflight(exchange)) return;
            String method = exchange.getRequestMethod().toUpperCase();
            String path = exchange.getRequestURI().getPath();

            try {
                if ("GET".equals(method) && path.startsWith("/api/hotel-favorites/user/")) {
                    int userId = parseTrailingInt(path, "/api/hotel-favorites/user/", 1);
                    CorsHandler.sendJson(exchange, 200, JsonUtil.intListToJson(bookmarkDAO.getHotelFavorites(userId)));
                    return;
                }
                if ("POST".equals(method) && path.equals("/api/hotel-favorites/toggle")) {
                    String body = readRequestBody(exchange);
                    int userId = JsonUtil.getJsonIntField(body, "userId", 1);
                    int hotelId = JsonUtil.getJsonIntField(body, "hotelId", 0);
                    List<Integer> updated = bookmarkDAO.toggleHotelFavorite(userId, hotelId);
                    CorsHandler.sendJson(exchange, 200, JsonUtil.intListToJson(updated));
                    return;
                }
                CorsHandler.sendError(exchange, 404, "Endpoint not found.");
            } catch (Exception e) {
                CorsHandler.sendError(exchange, 400, e.getMessage());
            }
        }
    }

    static class NotesHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (CorsHandler.handlePreflight(exchange)) return;
            String method = exchange.getRequestMethod().toUpperCase();
            String path = exchange.getRequestURI().getPath();

            try {
                if ("GET".equals(method) && path.startsWith("/api/notes/user/")) {
                    int userId = parseTrailingInt(path, "/api/notes/user/", 1);
                    CorsHandler.sendJson(exchange, 200, JsonUtil.listToJson(noteDAO.getNotesByUserId(userId)));
                    return;
                }
                if ("POST".equals(method) && (path.equals("/api/notes") || path.equals("/api/notes/"))) {
                    String body = readRequestBody(exchange);
                    EventNote n = new EventNote();
                    n.userId = JsonUtil.getJsonIntField(body, "userId", 1);
                    n.title = JsonUtil.getJsonStringField(body, "title");
                    n.content = JsonUtil.getJsonStringField(body, "content");
                    n.category = JsonUtil.getJsonStringField(body, "category");
                    n.date = JsonUtil.getJsonStringField(body, "date");
                    if (n.title.isEmpty() || n.content.isEmpty()) {
                        CorsHandler.sendError(exchange, 400, "title and content are required.");
                        return;
                    }
                    CorsHandler.sendJson(exchange, 201, JsonUtil.toJson(noteDAO.addNote(n)));
                    return;
                }
                if ("DELETE".equals(method) && path.startsWith("/api/notes/")) {
                    int noteId = parseTrailingInt(path, "/api/notes/", -1);
                    if (noteId > 0 && noteDAO.deleteNote(noteId)) {
                        CorsHandler.sendJson(exchange, 200, "{\"deleted\":true}");
                    } else {
                        CorsHandler.sendError(exchange, 404, "Note not found.");
                    }
                    return;
                }
                CorsHandler.sendError(exchange, 404, "Endpoint not found.");
            } catch (Exception e) {
                CorsHandler.sendError(exchange, 400, e.getMessage());
            }
        }
    }

    static class SupabaseSyncHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (CorsHandler.handlePreflight(exchange)) return;
            String result = SupabaseSyncService.syncEventsFromMySQL(eventDAO);
            CorsHandler.sendJson(exchange, 200, result);
        }
    }

    private static int parseTrailingInt(String path, String prefix, int fallback) {
        if (path.length() > prefix.length()) {
            try {
                return Integer.parseInt(path.substring(prefix.length()).replaceAll("/+$", ""));
            } catch (NumberFormatException ignored) {
            }
        }
        return fallback;
    }

    private static Map<String, String> parseQuery(String rawQuery) {
        Map<String, String> map = new HashMap<>();
        if (rawQuery == null || rawQuery.isEmpty()) return map;
        for (String pair : rawQuery.split("&")) {
            int idx = pair.indexOf('=');
            if (idx > 0) {
                String k = URLDecoder.decode(pair.substring(0, idx), StandardCharsets.UTF_8);
                String v = URLDecoder.decode(pair.substring(idx + 1), StandardCharsets.UTF_8);
                map.put(k, v);
            }
        }
        return map;
    }

    private static String readRequestBody(HttpExchange exchange) throws IOException {
        try (BufferedReader br = new BufferedReader(new InputStreamReader(exchange.getRequestBody(), StandardCharsets.UTF_8))) {
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = br.readLine()) != null) {
                sb.append(line);
            }
            return sb.toString();
        }
    }
}
