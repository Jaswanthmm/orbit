package com.orbit.security;

import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.lang.reflect.Constructor;
import java.util.Map;

/**
 * Verifies Firebase ID tokens and extracts user identity.
 */
@Slf4j
@Component
public class FirebaseTokenVerifier {

    private final FirebaseAuth firebaseAuth;

    public FirebaseTokenVerifier(FirebaseAuth firebaseAuth) {
        this.firebaseAuth = firebaseAuth;
    }

    /**
     * Verify a Firebase ID token string.
     */
    public FirebaseToken verify(String idToken) throws FirebaseAuthException {
        // --- DEVELOPMENT MOCK ---
        // Allows testing without real Firebase credentials.
        if (idToken != null && idToken.startsWith("MOCK_TOKEN_")) {
            log.info("Using DEV MOCK Firebase token");
            String phoneNumber = idToken.substring(11); // Extract phone
            return createMockToken(phoneNumber);
        }
        // ------------------------

        return firebaseAuth.verifyIdToken(idToken);
    }

    public String getUid(FirebaseToken token) {
        if (token.getClaims().containsKey("mock_uid")) {
            return (String) token.getClaims().get("mock_uid");
        }
        return token.getUid();
    }

    public String getPhoneNumber(FirebaseToken token) {
        Object phone = token.getClaims().get("phone_number");
        return phone != null ? phone.toString() : null;
    }

    // Reflection hack to create a mock FirebaseToken for dev purposes
    private FirebaseToken createMockToken(String phoneNumber) {
        try {
            Constructor<FirebaseToken> ctor = FirebaseToken.class.getDeclaredConstructor(Map.class);
            ctor.setAccessible(true);
            return ctor.newInstance(Map.of(
                "phone_number", phoneNumber,
                "mock_uid", "mock-uid-" + phoneNumber
            ));
        } catch (Exception e) {
            throw new RuntimeException("Failed to create mock token", e);
        }
    }
}
