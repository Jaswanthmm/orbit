package com.orbit.model.dto;

import java.time.Instant;
import java.util.UUID;

/**
 * Post response DTO — returned to clients.
 * Excludes internal fields like embedding vectors.
 */
public record PostDTO(
    UUID id,
    String content,
    String categoryName,
    UUID categoryId,
    double latitude,
    double longitude,
    int radiusMeters,
    Instant createdAt,
    Instant expiresAt,
    int upvotes,
    int downvotes,
    int commentsCount,
    String userAlias,
    boolean boosted,
    double distance   // distance from requester in meters — computed at query time
) {}
