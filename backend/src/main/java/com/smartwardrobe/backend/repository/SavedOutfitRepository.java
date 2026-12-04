package com.smartwardrobe.backend.repository;

import com.smartwardrobe.backend.entity.SavedOutfit;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SavedOutfitRepository extends JpaRepository<SavedOutfit, Long> {
    List<SavedOutfit> findByUserIdOrderByIdDesc(Long userId);
    Optional<SavedOutfit> findByIdAndUserId(Long id, Long userId);
}
