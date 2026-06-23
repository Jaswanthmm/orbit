package com.orbit.controller;

import com.orbit.model.dto.SearchRequest;
import com.orbit.model.dto.SearchResponse;
import com.orbit.model.dto.PostDTO;
import com.orbit.service.SearchService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Search controller — semantic search and similar discussion detection.
 *
 * NOTE: Full embedding generation requires GeminiService (Phase 5).
 * Until then, these endpoints return empty results gracefully.
 */
@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
public class SearchController {

    private final SearchService searchService;

    /**
     * POST /api/search — semantic search for discussions nearby.
     */
    @PostMapping
    public ResponseEntity<SearchResponse> search(@Valid @RequestBody SearchRequest request) {
        int radius = request.radiusMeters() != null ? request.radiusMeters() : 1000;
        int limit = request.limit() != null ? request.limit() : 20;

        SearchResponse response = searchService.semanticSearch(
            request.query(), request.latitude(), request.longitude(), radius, limit
        );
        return ResponseEntity.ok(response);
    }

    /**
     * POST /api/search/similar — find similar discussions while user types.
     */
    @PostMapping("/similar")
    public ResponseEntity<List<PostDTO>> findSimilar(@Valid @RequestBody SearchRequest request) {
        int radius = request.radiusMeters() != null ? request.radiusMeters() : 1000;
        int limit = request.limit() != null ? request.limit() : 3;

        List<PostDTO> results = searchService.findSimilar(
            request.query(), request.latitude(), request.longitude(), radius, limit
        );
        return ResponseEntity.ok(results);
    }
}
