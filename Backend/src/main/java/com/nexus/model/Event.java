package com.nexus.model;

import java.util.ArrayList;
import java.util.List;

public class Event {
    public int id;
    public String externalKey;
    public String slug;
    public String title;
    public String category;
    public String locationType;
    public Integer clubId;
    public String clubName;
    public String src;
    public String city;
    public String venue;
    public String day;
    public String month;
    public String date;
    public String time;
    public String startDate;
    public String endDate;
    public String startTime;
    public String endTime;
    public String startAt;
    public String endAt;
    public String timezone;
    public String timeStatus; // "upcoming", "ongoing", "past" (computed in Asia/Kolkata)
    public int priceAmount;
    public String price;
    public String status;
    public String registrationStatus;
    public String sourceUrl;
    public Integer total;
    public Integer registered;
    public Integer left;
    public String image;
    public String description;
    public boolean isLive;
    public List<Vendor> vendors = new ArrayList<>();
}
