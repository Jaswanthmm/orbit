package com.orbit.repository;

import com.orbit.model.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CategoryRepository extends JpaRepository<Category, UUID> {

    /**
     * Get all active categories sorted by display order.
     */
    List<Category> findByActiveTrueOrderBySortOrderAsc();

    /**
     * Find a category by name (case-insensitive).
     */
    Optional<Category> findByNameIgnoreCase(String name);

    /**
     * Check if a category name is already taken.
     */
    boolean existsByNameIgnoreCase(String name);
}
