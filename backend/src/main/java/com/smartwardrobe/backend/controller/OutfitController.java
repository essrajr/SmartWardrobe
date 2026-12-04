package com.smartwardrobe.backend.controller;

import com.smartwardrobe.backend.dto.OutfitResponse;
import com.smartwardrobe.backend.service.OutfitGeneratorService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/outfits")
public class OutfitController {

    private final OutfitGeneratorService outfitGeneratorService;

    public OutfitController(OutfitGeneratorService outfitGeneratorService) {
        this.outfitGeneratorService = outfitGeneratorService;
    }

    @GetMapping
    public List<OutfitResponse> outfits(Authentication auth,
                                        @RequestParam String occasion,
                                        @RequestParam(required = false) String season,
                                        @RequestParam(required = false) Double temperature,
                                        @RequestParam(required = false) String exclude,
                                        @RequestParam(required = false) List<Long> excludeIds) {
        Set<String> excludedSignatures = parseSignatures(exclude);
        Set<Long> excludedItemSet = excludeIds == null ? Set.of() : new HashSet<>(excludeIds);
        return outfitGeneratorService.generate(
                auth.getName(), occasion, season, temperature, excludedSignatures, excludedItemSet);
    }

    private Set<String> parseSignatures(String exclude) {
        if (exclude == null || exclude.isBlank()) {
            return Set.of();
        }
        return Arrays.stream(exclude.split(","))
                .map(String::trim)
                .filter(s -> !s.isBlank())
                .collect(Collectors.toSet());
    }
}
