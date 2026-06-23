package com.orbit.model.dto;

import jakarta.validation.constraints.NotNull;

/**
 * Request params for fetching nearby posts.
 */
public record NearbyPostsRequest(

    @NotNull(message = "Latitude is required")
    Double latitude,

    @NotNull(message = "Longitude is required")
    Double longitude,

    /** Radius in meters: 500, 1000, 3000, 5000. Defaults to 1000. */
    Integer radiusMeters,

    /** Category filter (optional) */
    String category,

    /** Sort: "relevance" (default), "newest", "popular" */
    String sort,

    /** Page number for pagination (0-based) */
    Integer page,

    /** Page size (default: 30) */
    Integer size
) {}
