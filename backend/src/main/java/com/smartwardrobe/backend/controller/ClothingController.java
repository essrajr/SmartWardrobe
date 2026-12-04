package com.smartwardrobe.backend.controller;

import com.smartwardrobe.backend.dto.ClothingForm;
import com.smartwardrobe.backend.dto.ClothingResponse;
import com.smartwardrobe.backend.service.ClothingService;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/clothes")
public class ClothingController {

    private final ClothingService clothingService;

    public ClothingController(ClothingService clothingService) {
        this.clothingService = clothingService;
    }

    @GetMapping
    public List<ClothingResponse> list(Authentication auth,
                                       @RequestParam(required = false) String q,
                                       @RequestParam(required = false) String category,
                                       @RequestParam(required = false) String color,
                                       @RequestParam(required = false) String season,
                                       @RequestParam(required = false) String style) {
        return clothingService.list(auth.getName(), q, category, color, season, style);
    }

    @GetMapping("/{id}")
    public ClothingResponse get(Authentication auth, @PathVariable Long id) {
        return clothingService.get(auth.getName(), id);
    }

    // Le formulaire React envoie du multipart (texte + image), donc @ModelAttribute et non @RequestBody
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ClothingResponse add(Authentication auth,
                                @Valid @ModelAttribute ClothingForm form,
                                @RequestParam("image") MultipartFile image) {
        return clothingService.add(auth.getName(), form, image);
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ClothingResponse update(Authentication auth,
                                   @PathVariable Long id,
                                   @Valid @ModelAttribute ClothingForm form,
                                   @RequestParam(value = "image", required = false) MultipartFile image) {
        return clothingService.update(auth.getName(), id, form, image);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(Authentication auth, @PathVariable Long id) {
        clothingService.delete(auth.getName(), id);
        return ResponseEntity.noContent().build();
    }
}