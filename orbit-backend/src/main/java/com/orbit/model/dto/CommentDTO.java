package com.orbit.model.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Comment response DTO with nested children for threaded display.
 */
public record CommentDTO(
    UUID id,
    UUID postId,
    String content,
    String userAlias,
    int upvotes,
    int depth,
    Instant createdAt,
    UUID parentCommentId,
    List<CommentDTO> replies
) {}
