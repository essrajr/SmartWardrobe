package com.smartwardrobe.backend.controller;

import com.smartwardrobe.backend.dto.SaveOutfitRequest;
import com.smartwardrobe.backend.dto.SavedOutfitResponse;
import com.smartwardrobe.backend.service.SavedOutfitService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/saved-outfits")
public class SavedOutfitController {

    private final SavedOutfitService savedOutfitService;

    public SavedOutfitController(SavedOutfitService savedOutfitService) {
        this.savedOutfitService = savedOutfitService;
    }

    @GetMapping
    public List<SavedOutfitResponse> list(Authentication auth) {
        return savedOutfitService.list(auth.getName());
    }

    @PostMapping
    public SavedOutfitResponse save(Authentication auth, @Valid @RequestBody SaveOutfitRequest req) {
        return savedOutfitService.save(auth.getName(), req);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(Authentication auth, @PathVariable Long id) {
        savedOutfitService.delete(auth.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
