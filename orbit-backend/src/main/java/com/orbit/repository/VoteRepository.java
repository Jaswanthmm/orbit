package com.orbit.repository;

import com.orbit.model.entity.Vote;
import com.orbit.model.enums.TargetType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface VoteRepository extends JpaRepository<Vote, UUID> {

    /**
     * Find an existing vote by a user on a specific target.
     * Used to check for duplicates and toggle votes.
     */
    Optional<Vote> findByUserIdAndTargetIdAndTargetType(UUID userId, UUID targetId, TargetType targetType);

    /**
     * Check if a user has already voted on a target.
     */
    boolean existsByUserIdAndTargetIdAndTargetType(UUID userId, UUID targetId, TargetType targetType);
}
