package com.orbit.model.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

/**
 * Request body for creating a new post.
 */
public record CreatePostRequest(

    @NotBlank(message = "Content is required")
    @Size(max = 2000, message = "Content must be at most 2000 characters")
    String content,

    @NotNull(message = "Category is required")
    UUID categoryId,

    @NotNull(message = "Latitude is required")
    Double latitude,

    @NotNull(message = "Longitude is required")
    Double longitude,

    /** Radius in meters: 500, 1000, 3000, 5000 */
    @NotNull(message = "Radius is required")
    Integer radiusMeters,

    /** Expiry in hours: 1, 6, 24, 168 (7 days) */
    @NotNull(message = "Expiry hours is required")
    Integer expiryHours,

    /** Optional boost toggle */
    Boolean boosted
) {}
