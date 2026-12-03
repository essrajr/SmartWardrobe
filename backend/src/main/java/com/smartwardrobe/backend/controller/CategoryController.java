package com.smartwardrobe.backend.controller;

import com.smartwardrobe.backend.entity.Category;
import com.smartwardrobe.backend.repository.CategoryRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
public class CategoryController {

    private final CategoryRepository categoryRepository;

    public CategoryController(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @GetMapping("/api/categories")
    public List<Category> getCategories() {
        return categoryRepository.findAll();
    }
}