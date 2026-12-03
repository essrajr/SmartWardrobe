package com.smartwardrobe.backend.dto;

import java.util.List;

public record OutfitResponse(int score, List<ClothingResponse> items) {}