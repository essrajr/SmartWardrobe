package com.smartwardrobe.backend.dto;

public record AuthResponse(
        String token,
        Long userId,
        String email,
        String firstName,
        String lastName,
        Integer age
) {}