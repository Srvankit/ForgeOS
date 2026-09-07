package com.velorix.forgeos.shared.security;

import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    @Test
    void roundTripsAccessToken() {
        JwtService jwtService = jwtService("test-only-jwt-secret-key-32bytes!!");
        UUID userId = UUID.randomUUID();

        String token = jwtService.createAccessToken(userId, "dev@example.com");
        AuthenticatedUser user = jwtService.parseAccessToken(token);

        assertThat(user.userId()).isEqualTo(userId);
        assertThat(user.email()).isEqualTo("dev@example.com");
        assertThat(jwtService.accessTokenExpiresInSeconds()).isEqualTo(900);
    }

    @Test
    void rejectsTamperedToken() {
        JwtService jwtService = jwtService("test-only-jwt-secret-key-32bytes!!");
        String token = jwtService.createAccessToken(UUID.randomUUID(), "dev@example.com");

        assertThatThrownBy(() -> jwtService.parseAccessToken(token + "x"))
                .isInstanceOf(InvalidAccessTokenException.class);
    }

    private JwtService jwtService(String secret) {
        ForgeOsSecurityProperties properties = new ForgeOsSecurityProperties();
        properties.getJwt().setSecret(secret);
        return new JwtService(properties);
    }
}
