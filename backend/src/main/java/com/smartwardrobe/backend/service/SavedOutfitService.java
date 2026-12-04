package com.smartwardrobe.backend.service;

import com.smartwardrobe.backend.dto.SaveOutfitRequest;
import com.smartwardrobe.backend.dto.SavedOutfitResponse;
import com.smartwardrobe.backend.entity.ClothingItem;
import com.smartwardrobe.backend.entity.SavedOutfit;
import com.smartwardrobe.backend.entity.User;
import com.smartwardrobe.backend.repository.ClothingItemRepository;
import com.smartwardrobe.backend.repository.SavedOutfitRepository;
import com.smartwardrobe.backend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;

@Service
public class SavedOutfitService {

    private final SavedOutfitRepository savedOutfitRepo;
    private final ClothingItemRepository clothingRepo;
    private final UserRepository userRepo;

    public SavedOutfitService(SavedOutfitRepository savedOutfitRepo,
                              ClothingItemRepository clothingRepo,
                              UserRepository userRepo) {
        this.savedOutfitRepo = savedOutfitRepo;
        this.clothingRepo = clothingRepo;
        this.userRepo = userRepo;
    }

    private User currentUser(String email) {
        return userRepo.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    @Transactional(readOnly = true)
    public List<SavedOutfitResponse> list(String email) {
        User user = currentUser(email);
        return savedOutfitRepo.findByUserIdOrderByIdDesc(user.getId()).stream()
                .map(SavedOutfitResponse::from)
                .toList();
    }

    @Transactional
    public SavedOutfitResponse save(String email, SaveOutfitRequest req) {
        User user = currentUser(email);

        // Vérifie que chaque vêtement appartient bien à l'utilisateur connecté
        List<ClothingItem> ownedItems = new ArrayList<>();
        for (Long itemId : new LinkedHashSet<>(req.itemIds())) {
            ClothingItem item = clothingRepo.findByIdAndUserId(itemId, user.getId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.BAD_REQUEST, "One or more clothing items were not found in your wardrobe"));
            ownedItems.add(item);
        }

        SavedOutfit outfit = new SavedOutfit();
        outfit.setUser(user);
        outfit.setName(req.name().trim());
        outfit.setOccasion(req.occasion().trim().toLowerCase());
        outfit.setSeason(req.season() == null || req.season().isBlank() ? null : req.season().trim());
        outfit.setScore(req.score());
        outfit.setItems(ownedItems);

        return SavedOutfitResponse.from(savedOutfitRepo.save(outfit));
    }

    @Transactional
    public void delete(String email, Long id) {
        User user = currentUser(email);
        SavedOutfit outfit = savedOutfitRepo.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Saved outfit not found"));
        savedOutfitRepo.delete(outfit);
    }
}
