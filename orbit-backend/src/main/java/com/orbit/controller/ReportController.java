package com.orbit.controller;

import com.orbit.model.dto.ReportRequest;
import com.orbit.model.entity.Report;
import com.orbit.model.entity.User;
import com.orbit.repository.ReportRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportRepository reportRepository;

    /**
     * POST /api/reports — submit a report for a post, comment, or user.
     */
    @PostMapping
    public ResponseEntity<Map<String, Object>> submitReport(
        @AuthenticationPrincipal User user,
        @Valid @RequestBody ReportRequest request
    ) {
        Report report = Report.builder()
            .reporter(user)
            .targetId(request.targetId())
            .targetType(request.targetType())
            .reason(request.reason())
            .description(request.description())
            .build();

        Report saved = reportRepository.save(report);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
            "id", saved.getId(),
            "message", "Report submitted. Our moderators will review it."
        ));
    }
}
