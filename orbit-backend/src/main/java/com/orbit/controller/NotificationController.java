package com.orbit.controller;

import com.orbit.model.entity.User;
import com.orbit.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    /**
     * GET /api/notifications
     */
    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getNotifications(
        @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(notificationService.getUserNotifications(user.getId()));
    }

    /**
     * PUT /api/notifications/{id}/read
     */
    @PutMapping("/{id}/read")
    public ResponseEntity<Void> markAsRead(
        @AuthenticationPrincipal User user,
        @PathVariable UUID id
    ) {
        notificationService.markAsRead(id, user.getId());
        return ResponseEntity.noContent().build();
    }

    /**
     * GET /api/notifications/unread-count
     */
    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Long>> getUnreadCount(
        @AuthenticationPrincipal User user
    ) {
        long count = notificationService.getUnreadCount(user.getId());
        return ResponseEntity.ok(Map.of("count", count));
    }
}
