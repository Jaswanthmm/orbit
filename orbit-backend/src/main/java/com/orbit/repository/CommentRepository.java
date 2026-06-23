package com.orbit.repository;

import com.orbit.model.entity.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CommentRepository extends JpaRepository<Comment, UUID> {

    /**
     * Get all comments for a post, ordered by creation time.
     * The service layer will build the threaded tree structure.
     */
    List<Comment> findByPostIdOrderByCreatedAtAsc(UUID postId);

    /**
     * Get direct replies to a comment.
     */
    List<Comment> findByParentCommentIdOrderByCreatedAtAsc(UUID parentCommentId);

    /**
     * Count comments by user.
     */
    long countByUserId(UUID userId);

    /**
     * Count total comments created after a timestamp.
     */
    long countByCreatedAtAfter(java.time.Instant after);
}
