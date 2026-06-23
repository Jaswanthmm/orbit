package com.orbit.websocket;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Handles real-time spatial feed updates.
 * Clients connect and send their location and radius.
 * The server pushes new posts to clients whose radius overlaps the post.
 */
@Slf4j
@Component
public class LiveFeedHandler extends TextWebSocketHandler {

    private final ObjectMapper objectMapper = new ObjectMapper();

    // Map of session ID -> Client location context
    private final Map<String, ClientContext> activeSessions = new ConcurrentHashMap<>();

    record ClientContext(WebSocketSession session, double lat, double lng, int radiusMeters) {}

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        log.info("WebSocket connected: {}", session.getId());
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        // Client sends {"lat": 37.7749, "lng": -122.4194, "radius": 1000} to subscribe
        try {
            var payload = objectMapper.readValue(message.getPayload(), Map.class);
            double lat = Double.parseDouble(payload.get("lat").toString());
            double lng = Double.parseDouble(payload.get("lng").toString());
            int radius = Integer.parseInt(payload.getOrDefault("radius", "1000").toString());

            activeSessions.put(session.getId(), new ClientContext(session, lat, lng, radius));
            log.debug("Session {} subscribed to lat={}, lng={}, radius={}", session.getId(), lat, lng, radius);
            
            session.sendMessage(new TextMessage("{\"type\":\"SUBSCRIBED\"}"));
        } catch (Exception e) {
            log.warn("Invalid WebSocket message from {}: {}", session.getId(), message.getPayload());
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        activeSessions.remove(session.getId());
        log.info("WebSocket closed: {}", session.getId());
    }

    /**
     * Called by PostService when a new post is created.
     * Broadcasts the post to all connected clients whose radius overlaps.
     */
    public void broadcastNewPost(Object postDTO, double postLat, double postLng) {
        activeSessions.values().forEach(client -> {
            double distance = calculateDistance(client.lat(), client.lng(), postLat, postLng);
            
            // If post is within client's radius
            if (distance <= client.radiusMeters()) {
                try {
                    Map<String, Object> event = Map.of(
                        "type", "NEW_POST",
                        "data", postDTO
                    );
                    client.session().sendMessage(new TextMessage(objectMapper.writeValueAsString(event)));
                } catch (IOException e) {
                    log.error("Failed to broadcast to session {}", client.session().getId());
                }
            }
        });
    }

    // Haversine distance
    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                 + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                 * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return 6371000 * c;
    }
}
