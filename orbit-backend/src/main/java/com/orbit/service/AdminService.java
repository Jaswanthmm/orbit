package com.orbit.service;

import com.orbit.exception.ResourceNotFoundException;
import com.orbit.model.dto.AdminUserDTO;
import com.orbit.model.dto.AnalyticsDTO;
import com.orbit.model.entity.Report;
import com.orbit.model.entity.User;
import com.orbit.model.enums.ReportStatus;
import com.orbit.repository.CommentRepository;
import com.orbit.repository.PostRepository;
import com.orbit.repository.ReportRepository;
import com.orbit.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final PostRepository postRepository;
    private final CommentRepository commentRepository;
    private final ReportRepository reportRepository;

    // ─── Analytics ──────────────────────────────────────────

    public AnalyticsDTO getAnalytics() {
        Instant now = Instant.now();
        Instant _24hAgo = now.minus(24, ChronoUnit.HOURS);
        Instant _7daysAgo = now.minus(7, ChronoUnit.DAYS);

        long totalUsers = userRepository.count();
        long activeUsersToday = userRepository.countByLastActiveAfter(_24hAgo);

        long totalPosts = postRepository.count();
        long postsToday = postRepository.countByCreatedAtAfter(_24hAgo);

        long totalComments = commentRepository.count();
        long commentsToday = commentRepository.countByCreatedAtAfter(_24hAgo);

        long pendingReports = reportRepository.countByStatus(ReportStatus.PENDING);

        List<Object[]> categoryCounts = postRepository.countByCategory(now);
        List<AnalyticsDTO.CategoryStat> trendingCategories = categoryCounts.stream()
            .limit(5)
            .map(row -> new AnalyticsDTO.CategoryStat((String) row[0], "", (Long) row[1]))
            .toList();

        Map<String, Long> postsByDay = new LinkedHashMap<>();
        // Mocked daily stats for now. In a real system, you'd use a native SQL GROUP BY date_trunc('day', created_at)
        postsByDay.put(now.toString().substring(0, 10), postsToday);

        return new AnalyticsDTO(
            totalUsers, activeUsersToday,
            totalPosts, postsToday,
            totalComments, commentsToday,
            pendingReports,
            trendingCategories,
            postsByDay
        );
    }

    // ─── Users ──────────────────────────────────────────────

    public Page<AdminUserDTO> getUsers(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return userRepository.findAllByOrderByCreatedAtDesc(pageable)
            .map(this::toAdminDTO);
    }

    @Transactional
    public void banUser(UUID userId, boolean ban) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        if (user.getRole().name().equals("ADMIN")) {
            throw new IllegalArgumentException("Cannot ban an admin");
        }

        user.setBanned(ban);
        userRepository.save(user);
        log.info("User {} {} ({})", ban ? "banned" : "unbanned", user.getAlias(), userId);
    }

    // ─── Reports ────────────────────────────────────────────

    public Page<Report> getReports(ReportStatus status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        if (status != null) {
            return reportRepository.findByStatusOrderByCreatedAtDesc(status, pageable);
        }
        return reportRepository.findAllByOrderByCreatedAtDesc(pageable);
    }

    @Transactional
    public void resolveReport(UUID reportId, ReportStatus status) {
        Report report = reportRepository.findById(reportId)
            .orElseThrow(() -> new ResourceNotFoundException("Report", "id", reportId));
        report.setStatus(status);
        report.setResolvedAt(Instant.now());
        reportRepository.save(report);
        log.info("Report {} resolved as {}", reportId, status);
    }

    // ─── DTO Conversion ─────────────────────────────────────

    private AdminUserDTO toAdminDTO(User user) {
        return new AdminUserDTO(
            user.getId(),
            user.getAlias(),
            user.getPhoneHash(),
            user.getFirebaseUid(),
            user.getRole().name(),
            user.getCreatedAt(),
            user.getLastActive(),
            user.getBanned(),
            postRepository.countByUserId(user.getId()),
            commentRepository.countByUserId(user.getId()),
            reportRepository.countByReporterId(user.getId())
        );
    }
}
