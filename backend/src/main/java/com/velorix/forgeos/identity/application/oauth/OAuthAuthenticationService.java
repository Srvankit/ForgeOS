package com.velorix.forgeos.identity.application.oauth;

import com.velorix.forgeos.identity.domain.ExternalIdentity;
import com.velorix.forgeos.identity.domain.ExternalIdentityProvider;
import com.velorix.forgeos.identity.domain.UserAccount;
import com.velorix.forgeos.identity.infrastructure.ExternalIdentityRepository;
import com.velorix.forgeos.identity.infrastructure.UserAccountRepository;
import com.velorix.forgeos.shared.exception.AuthenticationFailedException;
import com.velorix.forgeos.workspace.application.WorkspaceProvisioningService;
import com.velorix.forgeos.shared.security.TokenEncryptionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.UUID;

@Service
public class OAuthAuthenticationService {

    private final ExternalIdentityRepository externalIdentities;
    private final UserAccountRepository users;
    private final WorkspaceProvisioningService workspaceProvisioningService;
    private final OAuthLoginTicketService loginTicketService;
    private final TokenEncryptionService tokenEncryptionService;

    public OAuthAuthenticationService(
            ExternalIdentityRepository externalIdentities,
            UserAccountRepository users,
            WorkspaceProvisioningService workspaceProvisioningService,
            OAuthLoginTicketService loginTicketService,
            TokenEncryptionService tokenEncryptionService
    ) {
        this.externalIdentities = externalIdentities;
        this.users = users;
        this.workspaceProvisioningService = workspaceProvisioningService;
        this.loginTicketService = loginTicketService;
        this.tokenEncryptionService = tokenEncryptionService;
    }

    @Transactional
    public String authenticate(
            ExternalIdentityProvider provider,
            OAuthUserProfile profile
    ) {
        if (profile == null
                || profile.providerSubject() == null
                || profile.providerSubject().isBlank()
                || profile.email() == null
                || profile.email().isBlank()) {
            throw new AuthenticationFailedException(
                    "OAuth provider returned an invalid identity."
            );
        }

        String normalizedEmail =
                profile.email().trim().toLowerCase(Locale.ROOT);

        ExternalIdentity existingIdentity =
                externalIdentities
                        .findByProviderAndProviderSubject(
                                provider,
                                profile.providerSubject()
                        )
                        .orElse(null);

        if (existingIdentity != null) {
            UserAccount user = users.findById(existingIdentity.getUserId())
                    .filter(UserAccount::isActive)
                    .orElseThrow(() ->
                            new AuthenticationFailedException(
                                    "The linked ForgeOS account is unavailable."
                            )
                    );

            existingIdentity.updateProviderEmail(normalizedEmail);
            if (profile.accessToken() != null && !profile.accessToken().isBlank()) {
                existingIdentity.updateAccessToken(tokenEncryptionService.encrypt(profile.accessToken()));
                externalIdentities.save(existingIdentity);
            }

            return loginTicketService.create(user.getId());
        }

        UserAccount existingUser = users.findByEmailIgnoreCase(normalizedEmail).orElse(null);
        if (existingUser != null) {
            ExternalIdentity identity = externalIdentities.findByUserIdAndProvider(existingUser.getId(), provider).orElse(null);
            if (identity == null) {
                identity = ExternalIdentity.create(
                        existingUser.getId(),
                        provider,
                        profile.providerSubject(),
                        normalizedEmail,
                        profile.accessToken() == null || profile.accessToken().isBlank()
                                ? null
                                : tokenEncryptionService.encrypt(profile.accessToken())
                );
            } else {
                identity.updateProviderEmail(normalizedEmail);
                if (profile.accessToken() != null && !profile.accessToken().isBlank()) {
                    identity.updateAccessToken(tokenEncryptionService.encrypt(profile.accessToken()));
                }
            }
            externalIdentities.save(identity);
            return loginTicketService.create(existingUser.getId());
        }

        String displayName = profile.displayName();

        if (displayName == null || displayName.isBlank()) {
            displayName = normalizedEmail;
        }

        UserAccount user = UserAccount.register(
                normalizedEmail,
                null,
                displayName.trim()
        );

        user = users.save(user);

        workspaceProvisioningService.provisionPersonalWorkspace(
                user.getId(),
                user.getDisplayName()
        );

        ExternalIdentity identity = ExternalIdentity.create(
                user.getId(),
                provider,
                profile.providerSubject(),
                normalizedEmail,
                profile.accessToken() == null || profile.accessToken().isBlank()
                        ? null
                        : tokenEncryptionService.encrypt(profile.accessToken())
        );

        externalIdentities.save(identity);

        return loginTicketService.create(user.getId());
    }

    @Transactional
    public void linkAccount(
            UUID userId,
            ExternalIdentityProvider provider,
            OAuthUserProfile profile
    ) {
        if (userId == null) {
            throw new AuthenticationFailedException("User context is required for account linking.");
        }
        if (profile == null || profile.providerSubject() == null || profile.providerSubject().isBlank()) {
            throw new AuthenticationFailedException("Invalid OAuth profile for account linking.");
        }

        UserAccount user = users.findById(userId)
                .filter(UserAccount::isActive)
                .orElseThrow(() -> new AuthenticationFailedException("User account not found or inactive."));

        String normalizedEmail = profile.email() != null ? profile.email().trim().toLowerCase(Locale.ROOT) : user.getEmail();
        String encryptedToken = (profile.accessToken() != null && !profile.accessToken().isBlank())
                ? tokenEncryptionService.encrypt(profile.accessToken())
                : null;

        // Check if this user already has an identity for this provider
        ExternalIdentity userExistingIdentity = externalIdentities.findByUserIdAndProvider(userId, provider).orElse(null);
        if (userExistingIdentity != null) {
            userExistingIdentity.updateProviderEmail(normalizedEmail);
            if (encryptedToken != null) {
                userExistingIdentity.updateAccessToken(encryptedToken);
            }
            externalIdentities.save(userExistingIdentity);
            return;
        }

        // Check if identity exists by provider subject
        ExternalIdentity subjectIdentity = externalIdentities.findByProviderAndProviderSubject(provider, profile.providerSubject()).orElse(null);
        if (subjectIdentity != null) {
            subjectIdentity.updateProviderEmail(normalizedEmail);
            if (encryptedToken != null) {
                subjectIdentity.updateAccessToken(encryptedToken);
            }
            externalIdentities.save(subjectIdentity);
            return;
        }

        // Create new external identity linked to this user
        ExternalIdentity newIdentity = ExternalIdentity.create(
                user.getId(),
                provider,
                profile.providerSubject(),
                normalizedEmail,
                encryptedToken
        );
        externalIdentities.save(newIdentity);
    }
}