package com.orbit.model.dto;

import com.orbit.model.enums.VoteType;
import jakarta.validation.constraints.NotNull;

/**
 * Request body for voting on a post or comment.
 */
public record VoteRequest(

    @NotNull(message = "Vote type is required (UP or DOWN)")
    VoteType voteType
) {}
