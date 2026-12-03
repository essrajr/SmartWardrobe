package com.smartwardrobe.backend.dto;

import com.smartwardrobe.backend.entity.ClothingItem;

public record ClothingResponse(
        Long id,
        String name,
        Integer categoryId,
        String category,
        String type,
        String color,
        String season,
        String style,
        String imageUrl
) {
    public static ClothingResponse from(ClothingItem i) {
        return new ClothingResponse(
                i.getId(), i.getName(),
                i.getCategory().getId(), i.getCategory().getName(),
                i.getType(), i.getColor(), i.getSeason(), i.getStyle(),
                "/uploads/" + i.getImagePath());
    }
}