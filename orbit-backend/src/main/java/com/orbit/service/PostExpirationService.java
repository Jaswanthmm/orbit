package com.orbit.service;

import com.orbit.model.entity.Post;
import com.orbit.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class PostExpirationService {

    private final PostRepository postRepository;

    /**
     * Runs every 5 minutes to clean up expired posts.
     * 
     * In Orbit, ephemeral posts expire naturally. Instead of hard deleting,
     * we flag them as expired (by deleting them permanently from DB to save space,
     * or moving to an archive table if analytics are needed).
     * For the MVP, we hard delete to keep the DB lean.
     */
    @Scheduled(fixedRate = 300000) // 5 minutes
    @Transactional
    public void cleanupExpiredPosts() {
        log.info("Running scheduled cleanup for expired posts...");
        
        List<Post> expiredPosts = postRepository.findExpiredPosts(Instant.now());
        
        if (!expiredPosts.isEmpty()) {
            postRepository.deleteAll(expiredPosts);
            log.info("Deleted {} expired posts.", expiredPosts.size());
        }
    }
}
