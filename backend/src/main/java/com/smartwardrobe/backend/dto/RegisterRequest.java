package com.smartwardrobe.backend.dto;

import jakarta.validation.constraints.*;

public record RegisterRequest(
        @NotBlank @Email String email,
        @NotBlank @Size(min = 6, message = "Password must have at least 6 characters") String password,
        @NotBlank String firstName,
        @NotBlank String lastName,
        @NotNull @Min(5) @Max(120) Integer age
) {}