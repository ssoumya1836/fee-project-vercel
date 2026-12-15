package com.nexus.sync;

import com.nexus.dao.EventDAO;
import com.nexus.model.Event;
import com.nexus.util.JsonUtil;

import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Properties;

/**
 * SupabaseSyncService - Synchronizes verified MySQL events (via EventDAO/JDBC) to Supabase PostgREST.
 * Uses built-in Java 17 java.net.http.HttpClient (zero external dependencies).
 * Configured via SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY env vars or db.properties.
 */
public class SupabaseSyncService {

    private static final Properties props = new Properties();

    static {
        for (String p : new String[]{"db.properties", "../db.properties"}) {
            try (InputStream in = new FileInputStream(p)) {
                props.load(in);
                break;
            } catch (IOException ignored) {
            }
        }
    }

    private static String getConfig(String envKey, String propKey) {
        String env = System.getenv(envKey);
        if (env != null && !env.trim().isEmpty()) return env.trim();
        String prop = props.getProperty(propKey);
        return prop != null ? prop.trim() : "";
    }

    public static boolean isConfigured() {
        return !getConfig("SUPABASE_URL", "supabase.url").isEmpty()
            && !getConfig("SUPABASE_SERVICE_ROLE_KEY", "supabase.service_key").isEmpty();
    }

    public static String syncEventsFromMySQL(EventDAO eventDAO) {
        String supabaseUrl = getConfig("SUPABASE_URL", "supabase.url");
        String serviceKey = getConfig("SUPABASE_SERVICE_ROLE_KEY", "supabase.service_key");

        if (supabaseUrl.isEmpty() || serviceKey.isEmpty()) {
            return "{\"configured\":false,\"status\":\"SKIPPED\",\"synced\":0,\"message\":\"SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are not configured.\"}";
        }

        try {
            List<Event> events = eventDAO.getAllEvents();
            HttpClient client = HttpClient.newBuilder()
                    .connectTimeout(Duration.ofSeconds(10))
                    .build();

            int batchSize = 50;
            int totalSynced = 0;
            String endpoint = supabaseUrl.replaceAll("/+$", "") + "/rest/v1/events?on_conflict=slug";

            for (int i = 0; i < events.size(); i += batchSize) {
                List<Event> batch = events.subList(i, Math.min(i + batchSize, events.size()));
                String payload = buildSupabaseBatchPayload(batch);

                HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create(endpoint))
                        .timeout(Duration.ofSeconds(20))
                        .header("apikey", serviceKey)
                        .header("Authorization", "Bearer " + serviceKey)
                        .header("Content-Type", "application/json")
                        .header("Prefer", "resolution=merge-duplicates")
                        .POST(HttpRequest.BodyPublishers.ofString(payload))
                        .build();

                HttpResponse<String> resp = client.send(req, HttpResponse.BodyHandlers.ofString());
                if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
                    return "{\"configured\":true,\"status\":\"FAILED\",\"synced\":" + totalSynced
                         + ",\"httpStatus\":" + resp.statusCode()
                         + ",\"message\":\"" + JsonUtil.escape(resp.body()) + "\"}";
                }
                totalSynced += batch.size();
            }

            return "{\"configured\":true,\"status\":\"SYNCED\",\"synced\":" + totalSynced + "}";
        } catch (Exception e) {
            return "{\"configured\":true,\"status\":\"FAILED\",\"synced\":0,\"message\":\"" + JsonUtil.escape(e.getMessage()) + "\"}";
        }
    }

    private static String buildSupabaseBatchPayload(List<Event> batch) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < batch.size(); i++) {
            if (i > 0) sb.append(",");
            Event e = batch.get(i);
            String startAtTz = e.startAt != null ? (e.startAt.replace(" ", "T") + "+05:30") : null;
            String endAtTz = e.endAt != null ? (e.endAt.replace(" ", "T") + "+05:30") : null;
            sb.append("{")
              .append("\"external_key\":").append(JsonUtil.jsonStrOrNull(e.externalKey)).append(",")
              .append("\"slug\":").append(JsonUtil.jsonStrOrNull(e.slug)).append(",")
              .append("\"title\":").append(JsonUtil.jsonStrOrNull(e.title)).append(",")
              .append("\"category\":").append(JsonUtil.jsonStrOrNull(e.category)).append(",")
              .append("\"location_type\":").append(JsonUtil.jsonStrOrNull(e.locationType)).append(",")
              .append("\"club_name\":").append(JsonUtil.jsonStrOrNull(e.clubName)).append(",")
              .append("\"src_tag\":").append(JsonUtil.jsonStrOrNull(e.src)).append(",")
              .append("\"city\":").append(JsonUtil.jsonStrOrNull(e.city)).append(",")
              .append("\"venue\":").append(JsonUtil.jsonStrOrNull(e.venue)).append(",")
              .append("\"event_day\":").append(JsonUtil.jsonStrOrNull(e.day)).append(",")
              .append("\"event_month\":").append(JsonUtil.jsonStrOrNull(e.month)).append(",")
              .append("\"event_date_text\":").append(JsonUtil.jsonStrOrNull(e.date)).append(",")
              .append("\"event_time\":").append(JsonUtil.jsonStrOrNull(e.time)).append(",")
              .append("\"start_date\":").append(JsonUtil.jsonStrOrNull(e.startDate)).append(",")
              .append("\"end_date\":").append(JsonUtil.jsonStrOrNull(e.endDate)).append(",")
              .append("\"start_time\":").append(JsonUtil.jsonStrOrNull(e.startTime)).append(",")
              .append("\"end_time\":").append(JsonUtil.jsonStrOrNull(e.endTime)).append(",")
              .append("\"start_at\":").append(JsonUtil.jsonStrOrNull(startAtTz)).append(",")
              .append("\"end_at\":").append(JsonUtil.jsonStrOrNull(endAtTz)).append(",")
              .append("\"timezone\":\"Asia/Kolkata\",")
              .append("\"price_amount\":").append(e.priceAmount).append(",")
              .append("\"price_label\":").append(JsonUtil.jsonStrOrNull(e.price)).append(",")
              .append("\"status\":").append(JsonUtil.jsonStrOrNull(e.status)).append(",")
              .append("\"registration_status\":").append(JsonUtil.jsonStrOrNull(e.registrationStatus)).append(",")
              .append("\"source_url\":").append(JsonUtil.jsonStrOrNull(e.sourceUrl)).append(",")
              .append("\"total_capacity\":").append(JsonUtil.jsonIntOrNull(e.total)).append(",")
              .append("\"registered_count\":").append(JsonUtil.jsonIntOrNull(e.registered)).append(",")
              .append("\"spots_left\":").append(JsonUtil.jsonIntOrNull(e.left)).append(",")
              .append("\"image_url\":").append(JsonUtil.jsonStrOrNull(e.image)).append(",")
              .append("\"description\":").append(JsonUtil.jsonStrOrNull(e.description)).append(",")
              .append("\"is_live\":").append(e.isLive)
              .append("}");
        }
        sb.append("]");
        return sb.toString();
    }
}
