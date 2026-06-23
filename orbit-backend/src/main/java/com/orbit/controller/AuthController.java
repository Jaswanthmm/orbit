package com.orbit.controller;

import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;
import com.orbit.model.dto.AuthResponse;
import com.orbit.model.dto.UserDTO;
import com.orbit.model.entity.User;
import com.orbit.repository.UserRepository;
import com.orbit.security.FirebaseTokenVerifier;
import com.orbit.security.JwtService;
import com.orbit.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@Slf4j
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final FirebaseTokenVerifier tokenVerifier;
    private final UserService userService;
    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;

    /**
     * GET /api/auth/check?phone=...
     * Checks if a phone number is already registered in the system.
     */
    @GetMapping("/check")
    public ResponseEntity<Map<String, Boolean>> checkPhone(@RequestParam String phone) {
        boolean exists = userService.checkPhoneExists(phone);
        return ResponseEntity.ok(Map.of("exists", exists));
    }

    /**
     * POST /api/auth/login
     * Login using phone number and password. Returns custom JWT.
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> request) {
        String phone = request.get("phone");
        String password = request.get("password");

        if (phone == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Phone and password required"));
        }

        Optional<User> userOpt = userRepository.findByPhoneHash(userService.hashPhone(phone));
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
        }

        User user = userOpt.get();
        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
        }

        if (user.getBanned()) {
            return ResponseEntity.status(403).body(Map.of("error", "Account is banned"));
        }

        String jwt = jwtService.generateToken(user);
        return ResponseEntity.ok(Map.of(
            "token", jwt,
            "user", userService.toDTO(user)
        ));
    }

    /**
     * POST /api/auth/register-verify
     * Verifies Firebase OTP and creates a new user if one doesn't exist.
     * Does NOT return a JWT. Only used to prove phone ownership before password setup.
     */
    @PostMapping("/register-verify")
    public ResponseEntity<?> registerVerify(@RequestHeader("Authorization") String authHeader) {
        String idToken = extractToken(authHeader);
        if (idToken == null) return ResponseEntity.badRequest().body("Missing token");

        try {
            FirebaseToken decodedToken = tokenVerifier.verify(idToken);
            String firebaseUid = tokenVerifier.getUid(decodedToken);
            String phoneNumber = tokenVerifier.getPhoneNumber(decodedToken);

            UserService.UserRegistrationResult result = userService.findOrCreateUser(firebaseUid, phoneNumber);
            return ResponseEntity.ok(result);

        } catch (FirebaseAuthException e) {
            log.warn("Token verification failed: {}", e.getMessage());
            return ResponseEntity.status(401).body(Map.of("error", "Invalid Firebase token"));
        }
    }

    /**
     * POST /api/auth/setup-password
     * Accepts Firebase token (proof of ownership) and new password.
     * Sets the password and returns the permanent session JWT.
     */
    @PostMapping("/setup-password")
    public ResponseEntity<?> setupPassword(
        @RequestHeader("Authorization") String authHeader,
        @RequestBody Map<String, String> request
    ) {
        String idToken = extractToken(authHeader);
        String newPassword = request.get("password");

        if (idToken == null || newPassword == null || newPassword.length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid request or weak password"));
        }

        try {
            FirebaseToken decodedToken = tokenVerifier.verify(idToken);
            String firebaseUid = tokenVerifier.getUid(decodedToken);

            Optional<User> userOpt = userRepository.findByFirebaseUid(firebaseUid);
            if (userOpt.isEmpty()) {
                return ResponseEntity.status(404).body(Map.of("error", "User not found. Verify OTP first."));
            }

            User user = userOpt.get();
            user.setPasswordHash(passwordEncoder.encode(newPassword));
            userRepository.save(user);

            String jwt = jwtService.generateToken(user);
            return ResponseEntity.ok(Map.of(
                "token", jwt,
                "user", userService.toDTO(user)
            ));

        } catch (FirebaseAuthException e) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid Firebase token"));
        }
    }

    /**
     * POST /api/auth/reset-password
     * Exact same logic as setup-password, exposed as a clear endpoint.
     */
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(
        @RequestHeader("Authorization") String authHeader,
        @RequestBody Map<String, String> request
    ) {
        return setupPassword(authHeader, request);
    }

    /**
     * GET /api/auth/me
     * Fetch current user profile using Custom JWT.
     */
    @GetMapping("/me")
    public ResponseEntity<UserDTO> getMe(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(userService.toDTO(user));
    }

    private String extractToken(String header) {
        if (header != null && header.startsWith("Bearer ")) {
            return header.substring(7);
        }
        return null;
    }
}
