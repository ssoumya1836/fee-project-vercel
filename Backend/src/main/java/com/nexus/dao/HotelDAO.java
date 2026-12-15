package com.nexus.dao;

import com.nexus.db.DBConnection;
import com.nexus.model.Hotel;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

public class HotelDAO {

    public List<Hotel> getAllHotels() throws SQLException {
        List<Hotel> list = new ArrayList<>();
        String sql = "SELECT * FROM hotels ORDER BY id ASC";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {

            while (rs.next()) {
                list.add(mapRow(rs));
            }
        }
        return list;
    }

    public Hotel getHotelById(int id) throws SQLException {
        String sql = "SELECT * FROM hotels WHERE id = ?";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapRow(rs);
                }
            }
        }
        return null;
    }

    private Hotel mapRow(ResultSet rs) throws SQLException {
        Hotel h = new Hotel();
        h.id = rs.getInt("id");
        h.name = rs.getString("name");
        h.location = rs.getString("location");
        h.price = rs.getInt("price_per_night");
        h.rating = rs.getDouble("rating");
        h.type = rs.getString("hotel_type");
        h.image = rs.getString("image_url");
        return h;
    }
}
