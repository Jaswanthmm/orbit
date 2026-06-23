package com.orbit.model.entity;

import jakarta.persistence.*;
import lombok.*;
import org.locationtech.jts.geom.Point;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "posts")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Post {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private Category category;

    @Column(nullable = false, columnDefinition = "geography(Point, 4326)")
    private Point location;

    @Column(name = "radius_meters", nullable = false)
    private Integer radiusMeters = 1000;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(nullable = false)
    private Integer upvotes = 0;

    @Column(nullable = false)
    private Integer downvotes = 0;

    @Column(name = "comments_count", nullable = false)
    private Integer commentsCount = 0;

    @Column(name = "user_alias", nullable = false, length = 50)
    private String userAlias;

    @Column(nullable = false)
    private Boolean boosted = false;

    @Column(nullable = false)
    private Boolean flagged = false;

    @Column(name = "flag_reason")
    private String flagReason;

    @Column(columnDefinition = "moderation_status")
    private String moderation = "SAFE";

    /**
     * pgvector embedding stored as float array.
     * Mapped via native queries — JPA doesn't natively support vector type.
     */
    @Column(columnDefinition = "vector(768)")
    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.VECTOR)
    private float[] embedding;

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) this.createdAt = Instant.now();
        if (this.upvotes == null) this.upvotes = 0;
        if (this.downvotes == null) this.downvotes = 0;
        if (this.commentsCount == null) this.commentsCount = 0;
        if (this.boosted == null) this.boosted = false;
        if (this.flagged == null) this.flagged = false;
        if (this.moderation == null) this.moderation = "SAFE";
    }
}
