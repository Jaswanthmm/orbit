package com.orbit.service;

import com.orbit.exception.ResourceNotFoundException;
import com.orbit.model.dto.CreatePostRequest;
import com.orbit.model.dto.PostDTO;
import com.orbit.model.entity.Category;
import com.orbit.model.entity.Post;
import com.orbit.model.entity.User;
import com.orbit.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.orbit.websocket.LiveFeedHandler;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    private final CategoryService categoryService;
    private final RankingService rankingService;
    private final GeminiService geminiService;
    private final LiveFeedHandler liveFeedHandler;

    private static final GeometryFactory GEOMETRY_FACTORY =
        new GeometryFactory(new PrecisionModel(), 4326);

    // ─── Create ─────────────────────────────────────────────

    @Transactional
    public PostDTO createPost(User user, CreatePostRequest request) {
        Category category = categoryService.getCategoryById(request.categoryId());

        Point location = createPoint(request.longitude(), request.latitude());

        Instant expiresAt = Instant.now().plus(request.expiryHours(), ChronoUnit.HOURS);

        // Content Moderation (Synchronous)
        String moderationResult = geminiService.moderateContent(request.content());
        boolean isFlagged = !"SAFE".equals(moderationResult);

        Post post = Post.builder()
            .user(user)
            .content(request.content())
            .category(category)
            .location(location)
            .radiusMeters(request.radiusMeters())
            .expiresAt(expiresAt)
            .userAlias(user.getAlias())
            .boosted(request.boosted() != null && request.boosted())
            .flagged(isFlagged)
            .flagReason(isFlagged ? moderationResult : null)
            .moderation(moderationResult)
            .build();

        Post saved = postRepository.save(post);
        log.info("Post created: id={}, user={}, category={}, moderation={}", 
                 saved.getId(), user.getAlias(), category.getName(), moderationResult);

        PostDTO dto = toDTO(saved, 0);

        // Async Embedding Generation
        geminiService.generateEmbedding(request.content())
            .thenAccept(embedding -> updateEmbedding(saved.getId(), embedding));

        // WebSocket Broadcast (only if safe)
        if (!isFlagged) {
            liveFeedHandler.broadcastNewPost(dto, request.latitude(), request.longitude());
        }

        return dto;
    }

    // ─── Read ───────────────────────────────────────────────

    /**
     * Get nearby posts within a radius, sorted by ranking score.
     */
    public List<PostDTO> getNearbyPosts(
        double lat, double lng, int radiusMeters,
        int page, int size
    ) {
        int offset = page * size;
        List<Post> posts = postRepository.findNearbyPosts(lat, lng, radiusMeters, size, offset);

        return posts.stream()
            .map(post -> {
                double distance = calculateDistance(post, lat, lng);
                return toDTO(post, distance);
            })
            .sorted(Comparator.comparingDouble(
                (PostDTO p) -> rankingService.calculateScore(
                    postRepository.findById(p.id()).orElse(null),
                    p.distance()
                )
            ).reversed())
            .toList();
    }

    /**
     * Get a single post by ID with computed distance.
     */
    public PostDTO getPostById(UUID postId, double lat, double lng) {
        Post post = postRepository.findById(postId)
            .orElseThrow(() -> new ResourceNotFoundException("Post", "id", postId));
        double distance = calculateDistance(post, lat, lng);
        return toDTO(post, distance);
    }

    /**
     * Get raw post entity by ID (for internal use).
     */
    public Post getPostEntity(UUID postId) {
        return postRepository.findById(postId)
            .orElseThrow(() -> new ResourceNotFoundException("Post", "id", postId));
    }

    // ─── Delete ─────────────────────────────────────────────

    @Transactional
    public void deletePost(UUID postId, User user) {
        Post post = getPostEntity(postId);
        if (!post.getUser().getId().equals(user.getId())
            && !user.getRole().name().equals("ADMIN")) {
            throw new IllegalArgumentException("You can only delete your own posts");
        }
        postRepository.delete(post);
        log.info("Post deleted: id={}, by={}", postId, user.getAlias());
    }

    // ─── Embedding Update (called by EmbeddingService in Phase 5) ───

    @Transactional
    public void updateEmbedding(UUID postId, float[] embedding) {
        Post post = getPostEntity(postId);
        post.setEmbedding(embedding);
        postRepository.save(post);
    }

    // ─── DTO Conversion ─────────────────────────────────────

    public PostDTO toDTO(Post post, double distance) {
        return new PostDTO(
            post.getId(),
            post.getContent(),
            post.getCategory() != null ? post.getCategory().getName() : null,
            post.getCategory() != null ? post.getCategory().getId() : null,
            post.getLocation().getY(),  // latitude
            post.getLocation().getX(),  // longitude
            post.getRadiusMeters(),
            post.getCreatedAt(),
            post.getExpiresAt(),
            post.getUpvotes(),
            post.getDownvotes(),
            post.getCommentsCount(),
            post.getUserAlias(),
            post.getBoosted(),
            distance
        );
    }

    // ─── Helpers ────────────────────────────────────────────

    private Point createPoint(double longitude, double latitude) {
        Point point = GEOMETRY_FACTORY.createPoint(new Coordinate(longitude, latitude));
        point.setSRID(4326);
        return point;
    }

    private double calculateDistance(Post post, double lat, double lng) {
        // Haversine approximation in meters
        double postLat = post.getLocation().getY();
        double postLng = post.getLocation().getX();

        double dLat = Math.toRadians(postLat - lat);
        double dLng = Math.toRadians(postLng - lng);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                 + Math.cos(Math.toRadians(lat)) * Math.cos(Math.toRadians(postLat))
                 * Math.sin(dLng / 2) * Math.sin(dLng / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return 6371000 * c; // Earth radius in meters
    }
}
