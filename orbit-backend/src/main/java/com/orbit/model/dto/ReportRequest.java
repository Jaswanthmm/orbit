package com.orbit.model.dto;

import com.orbit.model.enums.TargetType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

/**
 * Request body for reporting a post, comment, or user.
 */
public record ReportRequest(

    @NotNull(message = "Target ID is required")
    UUID targetId,

    @NotNull(message = "Target type is required")
    TargetType targetType,

    @NotBlank(message = "Reason is required")
    String reason,

    /** Optional detailed description */
    String description
) {}
