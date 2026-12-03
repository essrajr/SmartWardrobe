package com.smartwardrobe.backend.repository;

import com.smartwardrobe.backend.entity.ClothingItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ClothingItemRepository extends JpaRepository<ClothingItem, Long> {
    List<ClothingItem> findByUserId(Long userId);
    Optional<ClothingItem> findByIdAndUserId(Long id, Long userId);
}