package com.orbit.service;

import com.orbit.model.entity.Post;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;

/**
 * Implements the Orbit ranking formula:
 *
 *   score = (upvotes - downvotes) × 1.0
 *         + commentsCount × 1.5
 *         + freshness(createdAt) × 2.0
 *         + proximity(distance) × 3.0
 *         + (boosted ? 5.0 : 0.0)
 */
@Service
public class RankingService {

    private static final double VOTE_WEIGHT      = 1.0;
    private static final double COMMENT_WEIGHT   = 1.5;
    private static final double FRESHNESS_WEIGHT = 2.0;
    private static final double PROXIMITY_WEIGHT = 3.0;
    private static final double BOOST_BONUS      = 5.0;

    /** Half-life for freshness decay (in hours). After this many hours, freshness = 0.5 */
    private static final double FRESHNESS_HALF_LIFE_HOURS = 6.0;

    /** Max distance in meters for proximity calculation */
    private static final double MAX_DISTANCE_METERS = 5000.0;

    /**
     * Calculate the ranking score for a post given the user's distance.
     *
     * @param post     the post entity
     * @param distance distance from the user in meters
     * @return computed ranking score (higher = more relevant)
     */
    public double calculateScore(Post post, double distance) {
        double voteScore     = (post.getUpvotes() - post.getDownvotes()) * VOTE_WEIGHT;
        double commentScore  = post.getCommentsCount() * COMMENT_WEIGHT;
        double freshness     = calculateFreshness(post.getCreatedAt()) * FRESHNESS_WEIGHT;
        double proximity     = calculateProximity(distance) * PROXIMITY_WEIGHT;
        double boost         = Boolean.TRUE.equals(post.getBoosted()) ? BOOST_BONUS : 0.0;

        return voteScore + commentScore + freshness + proximity + boost;
    }

    /**
     * Exponential decay based on post age.
     * Returns 1.0 for brand new posts, ~0.5 at half-life, approaching 0 for very old posts.
     */
    private double calculateFreshness(Instant createdAt) {
        double hoursOld = Duration.between(createdAt, Instant.now()).toMinutes() / 60.0;
        return Math.exp(-0.693 * hoursOld / FRESHNESS_HALF_LIFE_HOURS); // ln(2) ≈ 0.693
    }

    /**
     * Linear proximity bonus: closer = higher.
     * Returns 1.0 at 0m, 0.0 at MAX_DISTANCE_METERS or beyond.
     */
    private double calculateProximity(double distanceMeters) {
        if (distanceMeters >= MAX_DISTANCE_METERS) return 0.0;
        return 1.0 - (distanceMeters / MAX_DISTANCE_METERS);
    }
}
