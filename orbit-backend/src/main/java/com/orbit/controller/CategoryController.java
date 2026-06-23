package com.orbit.controller;

import com.orbit.model.entity.Category;
import com.orbit.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    /**
     * GET /api/categories — public endpoint, no auth required.
     */
    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getCategories() {
        List<Category> categories = categoryService.getActiveCategories();

        List<Map<String, Object>> response = categories.stream()
            .map(c -> Map.<String, Object>of(
                "id", c.getId(),
                "name", c.getName(),
                "icon", c.getIcon() != null ? c.getIcon() : "",
                "sortOrder", c.getSortOrder()
            ))
            .toList();

        return ResponseEntity.ok(response);
    }
}
