package com.velorix.forgeos.shared.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

@Service
public class JwtService {

    private final ForgeOsSecurityProperties properties;

    public JwtService(ForgeOsSecurityProperties properties) {
        this.properties = properties;
    }

    public String createAccessToken(UUID userId, String email) {
        Instant now = Instant.now();
        Instant expires = now.plus(properties.getJwt().getAccessTokenTtl());
        return Jwts.builder()
                .issuer(properties.getJwt().getIssuer())
                .subject(userId.toString())
                .claim("email", email)
                .claim("typ", "access")
                .issuedAt(Date.from(now))
                .expiration(Date.from(expires))
                .signWith(signingKey())
                .compact();
    }

    public AuthenticatedUser parseAccessToken(String token) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(signingKey())
                    .requireIssuer(properties.getJwt().getIssuer())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            if (!"access".equals(claims.get("typ", String.class))) {
                throw new JwtException("Unexpected token type");
            }
            return new AuthenticatedUser(UUID.fromString(claims.getSubject()), claims.get("email", String.class));
        } catch (JwtException | IllegalArgumentException exception) {
            throw new InvalidAccessTokenException();
        }
    }

    public long accessTokenExpiresInSeconds() {
        return properties.getJwt().getAccessTokenTtl().toSeconds();
    }

    private SecretKey signingKey() {
        String secret = properties.getJwt().getSecret();
        if (secret == null || secret.length() < 32) {
            throw new IllegalStateException("JWT secret is not configured");
        }
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }
}
