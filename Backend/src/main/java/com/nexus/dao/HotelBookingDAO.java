package com.nexus.dao;

import com.nexus.db.DBConnection;
import com.nexus.model.HotelBooking;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * HotelBookingDAO - Pure JDBC operations for partner hotel reservations.
 */
public class HotelBookingDAO {

    public HotelBooking bookHotel(HotelBooking b) throws SQLException {
        String bookingCode = "STAY-" + (1000 + new Random().nextInt(9000));
        b.bookingId = bookingCode;
        b.bookedAt = Instant.now().toString();
        if (b.userId <= 0) b.userId = 1;
        if (b.guests <= 0) b.guests = 1;
        if (b.nights <= 0) b.nights = 1;

        String sql = "INSERT INTO hotel_bookings "
                   + "(booking_code, hotel_id, user_id, hotel_name, location, guest_name, email, phone, guests, room_type, check_in, check_out, nights, total_price, special_requests) "
                   + "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, PreparedStatement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, bookingCode);
            ps.setInt(2, b.hotelId);
            ps.setInt(3, b.userId);
            ps.setString(4, b.hotelName != null ? b.hotelName : "");
            ps.setString(5, b.location != null ? b.location : "");
            ps.setString(6, b.guestName);
            ps.setString(7, b.email);
            ps.setString(8, b.phone != null ? b.phone : "");
            ps.setInt(9, b.guests);
            ps.setString(10, b.roomType != null && !b.roomType.isEmpty() ? b.roomType : "Deluxe Suite");
            ps.setString(11, b.checkIn);
            ps.setString(12, b.checkOut);
            ps.setInt(13, b.nights);
            ps.setInt(14, Math.max(0, b.totalPrice));
            ps.setString(15, b.specialRequests != null ? b.specialRequests : "");
            ps.executeUpdate();

            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) {
                    b.id = keys.getInt(1);
                }
            }
        }
        return b;
    }

    public List<HotelBooking> getBookingsByUserId(int userId) throws SQLException {
        List<HotelBooking> list = new ArrayList<>();
        String sql = "SELECT * FROM hotel_bookings WHERE user_id = ? ORDER BY booked_at DESC, id DESC";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, userId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    HotelBooking b = new HotelBooking();
                    b.id = rs.getInt("id");
                    b.bookingId = rs.getString("booking_code");
                    b.hotelId = rs.getInt("hotel_id");
                    b.userId = rs.getInt("user_id");
                    b.hotelName = rs.getString("hotel_name");
                    b.location = rs.getString("location");
                    b.guestName = rs.getString("guest_name");
                    b.email = rs.getString("email");
                    b.phone = rs.getString("phone");
                    b.guests = rs.getInt("guests");
                    b.roomType = rs.getString("room_type");
                    b.checkIn = rs.getString("check_in");
                    b.checkOut = rs.getString("check_out");
                    b.nights = rs.getInt("nights");
                    b.totalPrice = rs.getInt("total_price");
                    b.specialRequests = rs.getString("special_requests");
                    b.bookedAt = rs.getString("booked_at");
                    list.add(b);
                }
            }
        }
        return list;
    }

    public boolean cancelBooking(String bookingCode) throws SQLException {
        String sql = "DELETE FROM hotel_bookings WHERE booking_code = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, bookingCode);
            return ps.executeUpdate() > 0;
        }
    }
}
