package com.nexus.dao;

import com.nexus.db.DBConnection;
import com.nexus.model.Club;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

public class ClubDAO {

    public List<Club> getAllClubs() throws SQLException {
        List<Club> clubs = new ArrayList<>();
        String sql = "SELECT * FROM clubs ORDER BY club_type ASC, name ASC";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {

            while (rs.next()) {
                Club c = new Club();
                c.id = rs.getInt("id");
                c.slug = rs.getString("slug");
                c.name = rs.getString("name");
                c.category = rs.getString("category");
                c.desc = rs.getString("description");
                c.members = rs.getInt("members_count");
                c.src = rs.getString("club_type");
                c.pastEventsCount = rs.getInt("past_events_count");
                c.activeEvent = rs.getString("active_event_title");
                c.image = rs.getString("image_url");
                clubs.add(c);
            }
        }
        return clubs;
    }
}
