package com.orbit.service;

import com.orbit.model.entity.Notification;
import com.orbit.model.entity.User;
import com.orbit.model.enums.NotificationType;
import com.orbit.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    /**
     * Create and store a notification.
     */
    @Transactional
    public Notification createNotification(User user, NotificationType type, UUID referenceId, String message) {
        Notification notification = Notification.builder()
            .user(user)
            .type(type)
            .referenceId(referenceId)
            .message(message)
            .read(false)
            .build();

        Notification saved = notificationRepository.save(notification);
        log.debug("Notification created: type={}, user={}", type, user.getAlias());
        return saved;
    }

    /**
     * Get all notifications for a user.
     */
    public List<Map<String, Object>> getUserNotifications(UUID userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId)
            .stream()
            .map(n -> Map.<String, Object>of(
                "id", n.getId(),
                "type", n.getType().name(),
                "referenceId", n.getReferenceId() != null ? n.getReferenceId() : "",
                "message", n.getMessage(),
                "read", n.getRead(),
                "createdAt", n.getCreatedAt()
            ))
            .toList();
    }

    /**
     * Mark a notification as read.
     */
    @Transactional
    public void markAsRead(UUID notificationId, UUID userId) {
        Notification notification = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new IllegalArgumentException("Notification not found"));

        if (!notification.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Cannot modify another user's notification");
        }

        notification.setRead(true);
        notificationRepository.save(notification);
    }

    /**
     * Get unread notification count.
     */
    public long getUnreadCount(UUID userId) {
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }
}
