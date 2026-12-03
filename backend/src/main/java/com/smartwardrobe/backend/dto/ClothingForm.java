package com.smartwardrobe.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ClothingForm(
        @NotBlank String name,
        @NotNull Integer categoryId,
        String type,
        @NotBlank String color,
        @NotBlank String season,
        @NotBlank String style
) {}