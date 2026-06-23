package com.orbit.model.entity;

import com.orbit.model.enums.TargetType;
import com.orbit.model.enums.VoteType;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "votes",
       uniqueConstraints = @UniqueConstraint(
           name = "uq_votes_user_target",
           columnNames = {"user_id", "target_id", "target_type"}
       ))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Vote {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "target_id", nullable = false)
    private UUID targetId;

    @Enumerated(EnumType.STRING)
    @Column(name = "target_type", nullable = false, columnDefinition = "target_type")
    private TargetType targetType;

    @Enumerated(EnumType.STRING)
    @Column(name = "vote_type", nullable = false, columnDefinition = "vote_type")
    private VoteType voteType;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) this.createdAt = Instant.now();
    }
}
