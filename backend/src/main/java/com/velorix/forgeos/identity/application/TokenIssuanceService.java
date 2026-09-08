package com.velorix.forgeos.identity.application;

import com.velorix.forgeos.identity.api.AuthResponse;
import com.velorix.forgeos.identity.domain.UserAccount;
import com.velorix.forgeos.shared.security.JwtService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TokenIssuanceService {

    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;

    public TokenIssuanceService(
            JwtService jwtService,
            RefreshTokenService refreshTokenService
    ) {
        this.jwtService = jwtService;
        this.refreshTokenService = refreshTokenService;
    }

    @Transactional
    public AuthResponse issue(UserAccount user) {
        String accessToken =
                jwtService.createAccessToken(user.getId(), user.getEmail());

        RefreshTokenService.IssuedRefreshToken refresh =
                refreshTokenService.issue(user.getId());

        return new AuthResponse(
                accessToken,
                refresh.rawToken(),
                "Bearer",
                jwtService.accessTokenExpiresInSeconds(),
                new AuthResponse.UserSummary(
                        user.getId(),
                        user.getEmail(),
                        user.getDisplayName()
                )
        );
    }
}   