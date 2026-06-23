package com.orbit.model.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/**
 * Request body for semantic search.
 */
public record SearchRequest(

    @NotBlank(message = "Search query is required")
    String query,

    @NotNull(message = "Latitude is required")
    Double latitude,

    @NotNull(message = "Longitude is required")
    Double longitude,

    /** Radius filter in meters (default: 1000) */
    Integer radiusMeters,

    /** Max results (default: 20) */
    Integer limit
) {}
