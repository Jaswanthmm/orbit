package com.orbit.repository;

import com.orbit.model.entity.Report;
import com.orbit.model.enums.ReportStatus;
import com.orbit.model.enums.TargetType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface ReportRepository extends JpaRepository<Report, UUID> {

    /**
     * Admin: get reports filtered by status, newest first.
     */
    Page<Report> findByStatusOrderByCreatedAtDesc(ReportStatus status, Pageable pageable);

    /**
     * Admin: get all reports, newest first.
     */
    Page<Report> findAllByOrderByCreatedAtDesc(Pageable pageable);

    /**
     * Get reports for a specific target.
     */
    long countByTargetIdAndTargetType(UUID targetId, TargetType targetType);

    /**
     * Count pending reports.
     */
    long countByStatus(ReportStatus status);

    /**
     * Count reports filed by a user.
     */
    long countByReporterId(UUID reporterId);
}
