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
            }

            return loginTicketService.create(user.getId());
        }

        /*
         * Do not automatically merge an OAuth identity into an existing
         * password account merely because the email address matches.
         *
         * Account linking should be an explicit authenticated action.
         */
        if (users.findByEmailIgnoreCase(normalizedEmail).isPresent()) {
            throw new AuthenticationFailedException(
                    "An account already exists for this email. Sign in to that account and link the provider explicitly."
            );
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
}