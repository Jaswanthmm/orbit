package com.orbit.model.dto;

/**
 * Response after Firebase token verification.
 */
public record AuthResponse(
    UserDTO user,
    boolean newUser,
    String message
) {}
