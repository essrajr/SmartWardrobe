package com.smartwardrobe.backend.dto;

import com.smartwardrobe.backend.entity.SavedOutfit;

import java.time.LocalDateTime;
import java.util.List;

public record SavedOutfitResponse(
        Long id,
        String name,
        String occasion,
        String season,
        int score,
        LocalDateTime createdAt,
        List<ClothingResponse> items
) {
    public static SavedOutfitResponse from(SavedOutfit outfit) {
        List<ClothingResponse> clothing = outfit.getItems().stream()
                .map(ClothingResponse::from)
                .toList();
        return new SavedOutfitResponse(
                outfit.getId(),
                outfit.getName(),
                outfit.getOccasion(),
                outfit.getSeason(),
                outfit.getScore(),
                outfit.getCreatedAt(),
                clothing
        );
    }
}
