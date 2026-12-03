package com.smartwardrobe.backend.repository;

import com.smartwardrobe.backend.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoryRepository extends JpaRepository<Category, Integer> {
}
