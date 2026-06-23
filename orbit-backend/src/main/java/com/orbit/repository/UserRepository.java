package com.orbit.repository;

import com.orbit.model.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    /**
     * Find by Firebase UID — primary lookup after token verification.
     */
    Optional<User> findByFirebaseUid(String firebaseUid);

    /**
     * Find by Phone Hash — for phone + password login.
     */
    Optional<User> findByPhoneHash(String phoneHash);

    /**
     * Check if a Firebase UID is already registered.
     */
    boolean existsByFirebaseUid(String firebaseUid);

    /**
     * Admin: paginated user listing.
     */
    Page<User> findAllByOrderByCreatedAtDesc(Pageable pageable);

    /**
     * Count users active since a given timestamp (DAU metric).
     */
    long countByLastActiveAfter(Instant after);

    /**
     * Admin: find banned users.
     */
    Page<User> findByBannedTrueOrderByCreatedAtDesc(Pageable pageable);
}
