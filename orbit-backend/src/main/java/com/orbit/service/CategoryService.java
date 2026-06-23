package com.orbit.service;

import com.orbit.exception.ResourceNotFoundException;
import com.orbit.model.entity.Category;
import com.orbit.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;

    /**
     * Get all active categories sorted by display order.
     */
    public List<Category> getActiveCategories() {
        return categoryRepository.findByActiveTrueOrderBySortOrderAsc();
    }

    /**
     * Get category by ID.
     */
    public Category getCategoryById(UUID id) {
        return categoryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Category", "id", id));
    }

    // ─── Admin Operations ───────────────────────────────────

    /**
     * Create a new category.
     */
    @Transactional
    public Category createCategory(String name, String icon, int sortOrder) {
        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new IllegalArgumentException("Category '" + name + "' already exists");
        }
        Category category = Category.builder()
            .name(name)
            .icon(icon)
            .sortOrder(sortOrder)
            .active(true)
            .build();
        return categoryRepository.save(category);
    }

    /**
     * Update an existing category.
     */
    @Transactional
    public Category updateCategory(UUID id, String name, String icon, Integer sortOrder, Boolean active) {
        Category category = getCategoryById(id);
        if (name != null) category.setName(name);
        if (icon != null) category.setIcon(icon);
        if (sortOrder != null) category.setSortOrder(sortOrder);
        if (active != null) category.setActive(active);
        return categoryRepository.save(category);
    }

    /**
     * Soft-delete: deactivate a category.
     */
    @Transactional
    public void deleteCategory(UUID id) {
        Category category = getCategoryById(id);
        category.setActive(false);
        categoryRepository.save(category);
    }
}
