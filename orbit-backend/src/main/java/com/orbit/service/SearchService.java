package com.orbit.service;

import com.orbit.model.dto.PostDTO;
import com.orbit.model.dto.SearchResponse;
import com.orbit.model.entity.Post;
import com.orbit.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;

/**
 * Search service — handles semantic search using pgvector embeddings.
 *
 * Embedding generation is delegated to EmbeddingService (Phase 5).
 * This service consumes pre-generated embeddings for similarity search.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SearchService {

    private final PostRepository postRepository;
    private final PostService postService;
    private final GeminiService geminiService;

    /**
     * Perform semantic search by embedding similarity within a radius.
     */
    public SearchResponse semanticSearch(
        String query,
        double lat, double lng, int radiusMeters, int limit
    ) {
        float[] queryEmbedding = geminiService.generateEmbedding(query).join();
        String vectorString = toVectorString(queryEmbedding);

        List<Post> posts = postRepository.findBySimilarEmbedding(
            lat, lng, radiusMeters, vectorString, limit
        );

        List<PostDTO> results = posts.stream()
            .map(post -> {
                double distance = calculateDistance(post, lat, lng);
                return postService.toDTO(post, distance);
            })
            .toList();

        log.info("Semantic search '{}': {} results within {}m", query, results.size(), radiusMeters);
        return new SearchResponse(query, results.size(), results);
    }

    /**
     * Find similar discussions to a given content.
     * Used during post creation to suggest existing discussions.
     */
    public List<PostDTO> findSimilar(
        String content,
        double lat, double lng, int radiusMeters, int limit
    ) {
        float[] contentEmbedding = geminiService.generateEmbedding(content).join();
        String vectorString = toVectorString(contentEmbedding);

        List<Post> posts = postRepository.findBySimilarEmbedding(
            lat, lng, radiusMeters, vectorString, limit
        );

        return posts.stream()
            .map(post -> {
                double distance = calculateDistance(post, lat, lng);
                return postService.toDTO(post, distance);
            })
            .toList();
    }

    // ─── Helpers ────────────────────────────────────────────

    /**
     * Convert float[] to pgvector-compatible string: "[0.1,0.2,0.3,...]"
     */
    private String toVectorString(float[] embedding) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < embedding.length; i++) {
            if (i > 0) sb.append(",");
            sb.append(embedding[i]);
        }
        sb.append("]");
        return sb.toString();
    }

    private double calculateDistance(Post post, double lat, double lng) {
        double postLat = post.getLocation().getY();
        double postLng = post.getLocation().getX();
        double dLat = Math.toRadians(postLat - lat);
        double dLng = Math.toRadians(postLng - lng);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                 + Math.cos(Math.toRadians(lat)) * Math.cos(Math.toRadians(postLat))
                 * Math.sin(dLng / 2) * Math.sin(dLng / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return 6371000 * c;
    }
}
