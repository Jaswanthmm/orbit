package com.orbit.model.dto;

import java.time.Instant;
import java.util.UUID;

/**
 * User response DTO — public-facing, no sensitive data.
 */
public record UserDTO(
    UUID id,
    String alias,
    String role,
    Instant createdAt,
    Instant lastActive
) {}
