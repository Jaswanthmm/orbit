package com.orbit.model.dto;

import java.time.Instant;
import java.util.UUID;

/**
 * Admin-facing user DTO — includes moderation-relevant data.
 */
public record AdminUserDTO(
    UUID id,
    String alias,
    String phoneHash,
    String firebaseUid,
    String role,
    Instant createdAt,
    Instant lastActive,
    boolean banned,
    long postCount,
    long commentCount,
    long reportCount
) {}
