package com.velorix.forgeos.identity.application;

import com.velorix.forgeos.identity.api.AuthResponse;
import com.velorix.forgeos.identity.api.LoginRequest;
import com.velorix.forgeos.identity.api.RefreshRequest;
import com.velorix.forgeos.identity.api.RegisterRequest;
import com.velorix.forgeos.identity.domain.UserAccount;
import com.velorix.forgeos.identity.infrastructure.UserAccountRepository;
import com.velorix.forgeos.shared.events.DomainEventPublisher;
import com.velorix.forgeos.shared.exception.AuthenticationFailedException;
import com.velorix.forgeos.shared.exception.ConflictException;
import com.velorix.forgeos.shared.security.JwtService;
import com.velorix.forgeos.workspace.application.WorkspaceProvisioningService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
public class AuthenticationService {

    private final UserAccountRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;
    private final WorkspaceProvisioningService workspaceProvisioningService;
    private final DomainEventPublisher domainEventPublisher;

    public AuthenticationService(
            UserAccountRepository users,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            RefreshTokenService refreshTokenService,
            WorkspaceProvisioningService workspaceProvisioningService,
            DomainEventPublisher domainEventPublisher
    ) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.refreshTokenService = refreshTokenService;
        this.workspaceProvisioningService = workspaceProvisioningService;
        this.domainEventPublisher = domainEventPublisher;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (users.existsByEmailIgnoreCase(request.email())) {
            throw new ConflictException("An account with this email already exists.");
        }
        UserAccount user = users.save(UserAccount.register(
                request.email(),
                passwordEncoder.encode(request.password()),
                request.displayName()
        ));
        workspaceProvisioningService.provisionPersonalWorkspace(user.getId(), user.getDisplayName());
        domainEventPublisher.publish(new UserRegisteredEvent(user.getId(), user.getEmail(), Instant.now()));
        return issue(user);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        UserAccount user = users.findByEmailIgnoreCase(request.email())
                .filter(UserAccount::isActive)
                .orElseThrow(() -> new AuthenticationFailedException("Invalid email or password."));
        if (user.getPasswordHash() == null || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new AuthenticationFailedException("Invalid email or password.");
        }
        return issue(user);
    }

    @Transactional
    public AuthResponse refresh(RefreshRequest request) {
        RefreshTokenService.IssuedRefreshToken rotated = refreshTokenService.rotate(request.refreshToken());
        UserAccount user = users.findById(rotated.entity().getUserId())
                .filter(UserAccount::isActive)
                .orElseThrow(() -> new AuthenticationFailedException("Invalid refresh token."));
        String access = jwtService.createAccessToken(user.getId(), user.getEmail());
        return new AuthResponse(
                access,
                rotated.rawToken(),
                "Bearer",
                jwtService.accessTokenExpiresInSeconds(),
                new AuthResponse.UserSummary(user.getId(), user.getEmail(), user.getDisplayName())
        );
    }

    @Transactional
    public void logout(String refreshToken) {
        refreshTokenService.revoke(refreshToken);
    }

    private AuthResponse issue(UserAccount user) {
        String access = jwtService.createAccessToken(user.getId(), user.getEmail());
        RefreshTokenService.IssuedRefreshToken refresh = refreshTokenService.issue(user.getId());
        return new AuthResponse(
                access,
                refresh.rawToken(),
                "Bearer",
                jwtService.accessTokenExpiresInSeconds(),
                new AuthResponse.UserSummary(user.getId(), user.getEmail(), user.getDisplayName())
        );
    }
}
