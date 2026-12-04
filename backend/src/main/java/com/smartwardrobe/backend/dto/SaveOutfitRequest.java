package com.smartwardrobe.backend.dto;

import jakarta.validation.constraints.*;
import java.util.List;

public record SaveOutfitRequest(
        @NotBlank(message = "Outfit name is required")
        @Size(max = 100, message = "Outfit name must be at most 100 characters")
        String name,
        @NotBlank(message = "Occasion is required")
        @Size(max = 30)
        String occasion,
        @Size(max = 20)
        String season,
        @NotNull
        @Min(0)
        @Max(100)
        Integer score,
        @NotEmpty(message = "An outfit must contain at least one clothing item")
        List<Long> itemIds
) {}
