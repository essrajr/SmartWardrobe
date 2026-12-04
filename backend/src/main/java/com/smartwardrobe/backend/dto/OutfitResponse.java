package com.smartwardrobe.backend.dto;

import java.util.List;

public record OutfitResponse(
        int score,
        List<String> reasons,
        List<ClothingResponse> items,
        List<String> warnings,
        String signature
) {
    public OutfitResponse(int score, List<String> reasons, List<ClothingResponse> items) {
        this(score, reasons, items, List.of(), "");
    }
}
