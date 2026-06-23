package com.orbit.model.dto;

import java.util.List;
import java.util.Map;

/**
 * Analytics dashboard data for admins.
 */
public record AnalyticsDTO(
    long totalUsers,
    long activeUsersToday,
    long totalPosts,
    long postsToday,
    long totalComments,
    long commentsToday,
    long pendingReports,
    List<CategoryStat> trendingCategories,
    Map<String, Long> postsByDay        // last 7 days: "2026-06-22" -> 42
) {
    public record CategoryStat(
        String name,
        String icon,
        long postCount
    ) {}
}
