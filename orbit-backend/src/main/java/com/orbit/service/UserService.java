package com.orbit.service;

import com.orbit.exception.ResourceNotFoundException;
import com.orbit.model.dto.UserDTO;
import com.orbit.model.entity.User;
import com.orbit.model.enums.UserRole;
import com.orbit.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Optional;
import java.util.Random;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    // ─── Alias Generation ───────────────────────────────────

    private static final String[] COLORS = {
        "Blue", "Silver", "Green", "Red", "Golden", "Purple",
        "Crimson", "Amber", "Jade", "Coral", "Ivory", "Onyx",
        "Violet", "Scarlet", "Cyan", "Indigo", "Cobalt", "Emerald",
        "Ruby", "Sapphire", "Bronze", "Platinum", "Neon", "Shadow"
    };

    private static final String[] ANIMALS = {
        "Panda", "Falcon", "Tiger", "Wolf", "Phoenix", "Raven",
        "Dragon", "Hawk", "Panther", "Eagle", "Fox", "Lynx",
        "Bear", "Owl", "Viper", "Jaguar", "Crane", "Cobra",
        "Dolphin", "Stallion", "Sparrow", "Leopard", "Orca", "Mantis"
    };

    private final Random random = new Random();

    /**
     * Generate a random anonymous alias like "Blue Panda" or "Silver Falcon".
     */
    public String generateAlias() {
        String color = COLORS[random.nextInt(COLORS.length)];
        String animal = ANIMALS[random.nextInt(ANIMALS.length)];
        int suffix = random.nextInt(9000) + 1000; // 4-digit suffix for uniqueness
        return color + " " + animal + " #" + suffix;
    }

    // ─── User Operations ────────────────────────────────────

    /**
     * Find or create a user from a verified Firebase token.
     *
     * @param firebaseUid the unique Firebase user ID
     * @param phoneNumber the raw phone number (will be hashed before storage)
     * @return a result containing the user DTO and whether this is a new registration
     */
    @Transactional
    public UserRegistrationResult findOrCreateUser(String firebaseUid, String phoneNumber) {
        Optional<User> existing = userRepository.findByFirebaseUid(firebaseUid);

        if (existing.isPresent()) {
            User user = existing.get();
            user.setLastActive(Instant.now());
            userRepository.save(user);
            log.info("Existing user logged in: {} ({})", user.getAlias(), user.getId());
            return new UserRegistrationResult(toDTO(user), false);
        }

        // New user registration
        User newUser = User.builder()
            .firebaseUid(firebaseUid)
            .phoneHash(hashPhone(phoneNumber))
            .alias(generateAlias())
            .role(UserRole.USER)
            .banned(false)
            .build();

        User saved = userRepository.save(newUser);
        log.info("New user registered: {} ({})", saved.getAlias(), saved.getId());
        return new UserRegistrationResult(toDTO(saved), true);
    }

    /**
     * Get user by ID.
     */
    public User getUserById(UUID userId) {
        return userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }

    /**
     * Get user by Firebase UID.
     */
    public Optional<User> getUserByFirebaseUid(String firebaseUid) {
        return userRepository.findByFirebaseUid(firebaseUid);
    }

    /**
     * Update user's last known location.
     */
    @Transactional
    public void updateLocation(UUID userId, org.locationtech.jts.geom.Point location) {
        User user = getUserById(userId);
        user.setLocation(location);
        user.setLastActive(Instant.now());
        userRepository.save(user);
    }

    // ─── DTO Conversion ─────────────────────────────────────

    public UserDTO toDTO(User user) {
        return new UserDTO(
            user.getId(),
            user.getAlias(),
            user.getRole().name(),
            user.getCreatedAt(),
            user.getLastActive()
        );
    }

    // ═══ Internal Helpers ═══

    /**
     * SHA-256 hash of phone number for privacy.
     * Only admins can retrieve the real number via Firebase Admin SDK.
     */
    public String hashPhone(String phoneNumber) {
        if (phoneNumber == null) return "unknown";
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(phoneNumber.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 not available", e);
        }
    }

    /**
     * Check if a phone number is already registered.
     */
    public boolean checkPhoneExists(String phoneNumber) {
        return userRepository.findByPhoneHash(hashPhone(phoneNumber)).isPresent();
    }

    // ═══ Inner Types ═══

    public record UserRegistrationResult(UserDTO user, boolean newUser) {}
}
