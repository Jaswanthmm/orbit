package com.orbit.controller;

import com.orbit.model.dto.AdminUserDTO;
import com.orbit.model.dto.AnalyticsDTO;
import com.orbit.model.entity.Category;
import com.orbit.model.entity.Report;
import com.orbit.model.enums.ReportStatus;
import com.orbit.service.AdminService;
import com.orbit.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

/**
 * Admin endpoints.
 * All paths here are protected by ROLE_ADMIN in SecurityConfig.
 */
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final CategoryService categoryService;

    // ─── Analytics ──────────────────────────────────────────

    @GetMapping("/analytics")
    public ResponseEntity<AnalyticsDTO> getAnalytics() {
        return ResponseEntity.ok(adminService.getAnalytics());
    }

    // ─── Users ──────────────────────────────────────────────

    @GetMapping("/users")
    public ResponseEntity<Page<AdminUserDTO>> getUsers(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(adminService.getUsers(page, size));
    }

    @PostMapping("/users/{id}/ban")
    public ResponseEntity<Void> banUser(@PathVariable UUID id) {
        adminService.banUser(id, true);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/users/{id}/unban")
    public ResponseEntity<Void> unbanUser(@PathVariable UUID id) {
        adminService.banUser(id, false);
        return ResponseEntity.ok().build();
    }

    // ─── Reports ────────────────────────────────────────────

    @GetMapping("/reports")
    public ResponseEntity<Page<Report>> getReports(
        @RequestParam(required = false) ReportStatus status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(adminService.getReports(status, page, size));
    }

    @PostMapping("/reports/{id}/resolve")
    public ResponseEntity<Void> resolveReport(
        @PathVariable UUID id,
        @RequestParam ReportStatus status
    ) {
        adminService.resolveReport(id, status);
        return ResponseEntity.ok().build();
    }

    // ─── Categories ─────────────────────────────────────────

    @PostMapping("/categories")
    public ResponseEntity<Category> createCategory(
        @RequestParam String name,
        @RequestParam String icon,
        @RequestParam int sortOrder
    ) {
        return ResponseEntity.ok(categoryService.createCategory(name, icon, sortOrder));
    }

    @PutMapping("/categories/{id}")
    public ResponseEntity<Category> updateCategory(
        @PathVariable UUID id,
        @RequestParam(required = false) String name,
        @RequestParam(required = false) String icon,
        @RequestParam(required = false) Integer sortOrder,
        @RequestParam(required = false) Boolean active
    ) {
        return ResponseEntity.ok(categoryService.updateCategory(id, name, icon, sortOrder, active));
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable UUID id) {
        categoryService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }
}
