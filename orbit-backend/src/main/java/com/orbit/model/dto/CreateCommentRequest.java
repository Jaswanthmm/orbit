package com.orbit.model.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.UUID;

/**
 * Request body for creating a comment on a post.
 */
public record CreateCommentRequest(

    @NotBlank(message = "Comment content is required")
    @Size(max = 1000, message = "Comment must be at most 1000 characters")
    String content,

    /** Null for top-level comments; set for threaded replies */
    UUID parentCommentId
) {}
