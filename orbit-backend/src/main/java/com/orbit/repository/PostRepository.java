package com.orbit.repository;

import com.orbit.model.entity.Post;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Repository
public interface PostRepository extends JpaRepository<Post, UUID> {

    /**
     * Find active (non-expired, non-flagged) posts within a given radius
     * using PostGIS ST_DWithin for spatial filtering.
     * Returns posts ordered by created_at descending.
     */
    @Query(value = """
        SELECT p.*, ST_Distance(
            p.location,
            ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography
        ) AS dist
        FROM posts p
        WHERE ST_DWithin(
            p.location,
            ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography,
            :radiusMeters
        )
        AND p.expires_at > NOW()
        AND p.flagged = false
        ORDER BY p.created_at DESC
        LIMIT :limit OFFSET :offset
        """, nativeQuery = true)
    List<Post> findNearbyPosts(
        @Param("lat") double lat,
        @Param("lng") double lng,
        @Param("radiusMeters") int radiusMeters,
        @Param("limit") int limit,
        @Param("offset") int offset
    );

    /**
     * Semantic search: find posts near a location with similar embeddings.
     * Uses pgvector cosine distance operator (<=>) for ordering.
     */
    @Query(value = """
        SELECT p.*, ST_Distance(
            p.location,
            ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography
        ) AS dist
        FROM posts p
        WHERE ST_DWithin(
            p.location,
            ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography,
            :radiusMeters
        )
        AND p.expires_at > NOW()
        AND p.flagged = false
        AND p.embedding IS NOT NULL
        ORDER BY p.embedding <=> cast(:queryVector AS vector)
        LIMIT :limit
        """, nativeQuery = true)
    List<Post> findBySimilarEmbedding(
        @Param("lat") double lat,
        @Param("lng") double lng,
        @Param("radiusMeters") int radiusMeters,
        @Param("queryVector") String queryVector,
        @Param("limit") int limit
    );

    /**
     * Find posts by user ID.
     */
    List<Post> findByUserIdOrderByCreatedAtDesc(UUID userId);

    /**
     * Find expired posts that need cleanup.
     */
    @Query("SELECT p FROM Post p WHERE p.expiresAt < :now AND p.flagged = false")
    List<Post> findExpiredPosts(@Param("now") Instant now);

    /**
     * Count posts created after a given timestamp.
     */
    long countByCreatedAtAfter(Instant after);

    /**
     * Count posts by category.
     */
    @Query("SELECT p.category.name, COUNT(p) FROM Post p WHERE p.expiresAt > :now AND p.flagged = false GROUP BY p.category.name ORDER BY COUNT(p) DESC")
    List<Object[]> countByCategory(@Param("now") Instant now);

    /**
     * Count posts by user.
     */
    long countByUserId(UUID userId);
}
