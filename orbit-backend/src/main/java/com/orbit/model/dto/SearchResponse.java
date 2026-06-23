package com.orbit.model.dto;

import java.util.List;

/**
 * Semantic search response with scored results.
 */
public record SearchResponse(
    String query,
    int totalResults,
    List<PostDTO> results
) {}
