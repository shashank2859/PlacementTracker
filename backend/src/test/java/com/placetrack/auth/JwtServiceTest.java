package com.placetrack.auth;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;

class JwtServiceTest {

    private static final String SECRET =
            "phase2-jwt-test-secret-that-is-at-least-32-bytes";

    @Test
    void rejectsTokenSignedByDifferentSecret() {
        JwtService signer = new JwtService(SECRET, 3600000);
        JwtService verifier = new JwtService(
                "different-phase2-secret-that-is-at-least-32-bytes",
                3600000
        );
        User user = new User(
                "signature@example.test",
                "password-hash",
                UserRole.STUDENT
        );

        String token = signer.generateToken(user);

        assertFalse(verifier.isTokenValid(token));
    }

    @Test
    void rejectsExpiredToken() {
        JwtService jwtService = new JwtService(SECRET, -1);
        User user = new User(
                "expiration@example.test",
                "password-hash",
                UserRole.STUDENT
        );

        String token = jwtService.generateToken(user);

        assertFalse(jwtService.isTokenValid(token));
    }
}
