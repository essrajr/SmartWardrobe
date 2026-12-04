package com.smartwardrobe.backend.service;

import com.smartwardrobe.backend.dto.OutfitResponse;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class OutfitService {

    private final OutfitGeneratorService outfitGeneratorService;

    public OutfitService(OutfitGeneratorService outfitGeneratorService) {
        this.outfitGeneratorService = outfitGeneratorService;
    }

    public List<OutfitResponse> generate(String email, String occasion, String season) {
        return outfitGeneratorService.generate(email, occasion, season);
    }
}
