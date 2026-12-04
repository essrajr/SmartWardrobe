package com.smartwardrobe.backend.controller;

import com.smartwardrobe.backend.dto.OutfitResponse;
import com.smartwardrobe.backend.service.OutfitService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/outfits")
public class OutfitController {

    private final OutfitService outfitService;

    public OutfitController(OutfitService outfitService) {
        this.outfitService = outfitService;
    }

    @GetMapping
    public List<OutfitResponse> outfits(Authentication auth,
                                        @RequestParam String occasion,
                                        @RequestParam(required = false) String season) {
        return outfitService.generate(auth.getName(), occasion, season);
    }
}