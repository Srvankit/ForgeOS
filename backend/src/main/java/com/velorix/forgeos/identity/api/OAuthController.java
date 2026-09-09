package com.velorix.forgeos.identity.api;

import com.velorix.forgeos.config.ForgeOsProperties;
import com.velorix.forgeos.identity.application.oauth.OAuthAuthenticationService;
import com.velorix.forgeos.identity.application.oauth.OAuthAuthorizationClient;
import com.velorix.forgeos.identity.application.oauth.OAuthLoginStateService;
import com.velorix.forgeos.identity.application.oauth.OAuthUserProfile;
import com.velorix.forgeos.identity.domain.ExternalIdentityProvider;
import com.velorix.forgeos.shared.api.ApiVersions;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.beans.factory.annotation.Qualifier;

@RestController
@RequestMapping(ApiVersions.V1 + "/auth/oauth")
@Tag(name = "OAuth")
public class OAuthController {

    private final OAuthAuthorizationClient googleClient;
    private final OAuthAuthorizationClient githubClient;
    private final OAuthLoginStateService stateService;
    private final OAuthAuthenticationService authenticationService;

    public OAuthController(
            @Qualifier("googleOAuthAuthorizationClient")
            OAuthAuthorizationClient googleClient,

            @Qualifier("githubOAuthAuthorizationClient")
            OAuthAuthorizationClient githubClient,
            OAuthLoginStateService stateService,
            OAuthAuthenticationService authenticationService
    ) {
        this.googleClient = googleClient;
        this.githubClient = githubClient;
        this.stateService = stateService;
        this.authenticationService = authenticationService;
    }

    @GetMapping("/google")
    @SecurityRequirements
    @Operation(summary = "Start Google OAuth")
    public String google() {
        ensureConfigured(googleClient, "Google");

        String state = stateService.create("google");

        return googleClient.buildAuthorizationUrl(state);
    }

    @GetMapping("/github")
    @SecurityRequirements
    @Operation(summary = "Start GitHub OAuth")
    public String github() {
        ensureConfigured(githubClient, "GitHub");

        String state = stateService.create("github");

        return githubClient.buildAuthorizationUrl(state);
    }

    @GetMapping("/callback")
    @SecurityRequirements
    @ResponseStatus(HttpStatus.OK)
    @Operation(summary = "Complete OAuth callback")
    public OAuthCallbackResponse callback(
            @RequestParam String code,
            @RequestParam String state
    ) {
        String provider = stateService.consume(state);

        OAuthAuthorizationClient client;

        if ("google".equals(provider)) {
            client = googleClient;
        } else if ("github".equals(provider)) {
            client = githubClient;
        } else {
            throw new IllegalArgumentException("Unsupported OAuth provider.");
        }

        if (!client.isConfigured()) {
            throw new IllegalStateException(
                    "OAuth provider is not configured."
            );
        }

        OAuthUserProfile profile =
                client.exchangeCodeForUser(code);

        ExternalIdentityProvider identityProvider =
                "google".equals(provider)
                        ? ExternalIdentityProvider.GOOGLE
                        : ExternalIdentityProvider.GITHUB;

        String ticket =
                authenticationService.authenticate(
                        identityProvider,
                        profile
                );

        return new OAuthCallbackResponse(ticket);
    }

    private void ensureConfigured(
            OAuthAuthorizationClient client,
            String providerName
    ) {
        if (!client.isConfigured()) {
            throw new IllegalStateException(
                    providerName + " OAuth is not configured."
            );
        }
    }

    public record OAuthCallbackResponse(String ticket) {
    }
}