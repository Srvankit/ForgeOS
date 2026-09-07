package com.velorix.forgeos.identity.application;

import com.velorix.forgeos.identity.domain.RefreshToken;
import com.velorix.forgeos.identity.infrastructure.RefreshTokenRepository;
import com.velorix.forgeos.shared.exception.AuthenticationFailedException;
import com.velorix.forgeos.shared.security.ForgeOsSecurityProperties;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.HexFormat;
import java.util.UUID;

@Service
public class RefreshTokenService {

    private final RefreshTokenRepository repository;
    private final ForgeOsSecurityProperties properties;

    public RefreshTokenService(RefreshTokenRepository repository, ForgeOsSecurityProperties properties) {
        this.repository = repository;
        this.properties = properties;
    }

    @Transactional
    public IssuedRefreshToken issue(UUID userId) {
        String raw = UUID.randomUUID() + "." + UUID.randomUUID();
        RefreshToken token = RefreshToken.issue(
                userId,
                hash(raw),
                Instant.now().plus(properties.getJwt().getRefreshTokenTtl())
        );
        repository.save(token);
        return new IssuedRefreshToken(raw, token);
    }

    @Transactional
    public IssuedRefreshToken rotate(String rawToken) {
        RefreshToken existing = repository.findByTokenHash(hash(rawToken))
                .orElseThrow(() -> new AuthenticationFailedException("Refresh token is invalid."));
        if (!existing.isActive(Instant.now())) {
            throw new AuthenticationFailedException("Refresh token is invalid.");
        }
        IssuedRefreshToken next = issue(existing.getUserId());
        existing.revoke(next.entity().getId());
        return next;
    }

    @Transactional
    public void revoke(String rawToken) {
        repository.findByTokenHash(hash(rawToken)).ifPresent(token -> token.revoke(null));
    }

    public static String hash(String raw) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(raw.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is required");
        }
    }

    public record IssuedRefreshToken(String rawToken, RefreshToken entity) {
    }
}
