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
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@RestController
@RequestMapping(ApiVersions.V1 + "/auth/oauth")
@Tag(name = "OAuth")
public class OAuthController {

    private final OAuthAuthorizationClient googleClient;
    private final OAuthAuthorizationClient githubClient;
    private final OAuthLoginStateService stateService;
    private final OAuthAuthenticationService authenticationService;
    private final ForgeOsProperties properties;

    public OAuthController(
            @Qualifier("googleOAuthAuthorizationClient")
            OAuthAuthorizationClient googleClient,

            @Qualifier("githubOAuthAuthorizationClient")
            OAuthAuthorizationClient githubClient,
            OAuthLoginStateService stateService,
            OAuthAuthenticationService authenticationService,
            ForgeOsProperties properties
    ) {
        this.googleClient = googleClient;
        this.githubClient = githubClient;
        this.stateService = stateService;
        this.authenticationService = authenticationService;
        this.properties = properties;
    }

    @GetMapping("/google")
    @SecurityRequirements
    @Operation(summary = "Start Google OAuth")
    public ResponseEntity<?> google(HttpServletRequest request) {
        if (!googleClient.isConfigured()) {
            return errorRedirect("Google sign-in is not configured on the backend. Set FORGEOS_OAUTH_GOOGLE_CLIENT_ID and FORGEOS_OAUTH_GOOGLE_CLIENT_SECRET on the Render backend service, then redeploy.");
        }

        String state = stateService.create("google");
        String authorizationUrl = googleClient.buildAuthorizationUrl(state);

        String accept = request != null ? request.getHeader(HttpHeaders.ACCEPT) : null;
        if (accept != null && accept.contains("application/json") && !accept.contains("text/html")) {
            return ResponseEntity.ok(new OAuthUrlResponse(authorizationUrl));
        }

        return ResponseEntity.status(HttpStatus.FOUND)
                .location(URI.create(authorizationUrl))
                .build();
    }

    @GetMapping("/github")
    @SecurityRequirements
    @Operation(summary = "Start GitHub OAuth")
    public ResponseEntity<?> github(HttpServletRequest request) {
        if (!githubClient.isConfigured()) {
            return errorRedirect("GitHub sign-in is not configured on the backend. Set FORGEOS_OAUTH_GITHUB_CLIENT_ID and FORGEOS_OAUTH_GITHUB_CLIENT_SECRET on the Render backend service, then redeploy.");
        }

        String state = stateService.create("github");
        String authorizationUrl = githubClient.buildAuthorizationUrl(state);

        String accept = request != null ? request.getHeader(HttpHeaders.ACCEPT) : null;
        if (accept != null && accept.contains("application/json") && !accept.contains("text/html")) {
            return ResponseEntity.ok(new OAuthUrlResponse(authorizationUrl));
        }

        return ResponseEntity.status(HttpStatus.FOUND)
                .location(URI.create(authorizationUrl))
                .build();
    }

    @GetMapping({"/callback", "/google/callback", "/github/callback"})
    @SecurityRequirements
    @Operation(summary = "Complete OAuth callback")
    public ResponseEntity<?> callback(
            @RequestParam(required = false) String code,
            @RequestParam(required = false) String state,
            @RequestParam(required = false) String error,
            HttpServletRequest request,
            HttpServletResponse response
    ) throws IOException {
        String frontendBase = frontendBaseUrl();

        if (error != null && !error.isBlank()) {
            String redirectUrl = frontendBase + "/auth/callback?error=" + URLEncoder.encode(error, StandardCharsets.UTF_8);
            return ResponseEntity.status(HttpStatus.FOUND).location(URI.create(redirectUrl)).build();
        }

        if (code == null || state == null) {
            String redirectUrl = frontendBase + "/auth/callback?error=" + URLEncoder.encode("Missing OAuth code or state parameter", StandardCharsets.UTF_8);
            return ResponseEntity.status(HttpStatus.FOUND).location(URI.create(redirectUrl)).build();
        }

        try {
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
                throw new IllegalStateException("OAuth provider is not configured.");
            }

            OAuthUserProfile profile = client.exchangeCodeForUser(code);

            ExternalIdentityProvider identityProvider = "google".equals(provider)
                    ? ExternalIdentityProvider.GOOGLE
                    : ExternalIdentityProvider.GITHUB;

            String ticket = authenticationService.authenticate(identityProvider, profile);

            // Check if client expects JSON or browser redirect
            String accept = request.getHeader(HttpHeaders.ACCEPT);
            if (accept != null && accept.contains("application/json") && !accept.contains("text/html")) {
                return ResponseEntity.ok(new OAuthCallbackResponse(ticket));
            }

            String targetUrl = frontendBase + "/auth/callback?ticket=" + URLEncoder.encode(ticket, StandardCharsets.UTF_8);
            return ResponseEntity.status(HttpStatus.FOUND).location(URI.create(targetUrl)).build();
        } catch (Exception ex) {
            String targetUrl = frontendBase + "/auth/callback?error=" + URLEncoder.encode(ex.getMessage() != null ? ex.getMessage() : "OAuth authentication failed", StandardCharsets.UTF_8);
            return ResponseEntity.status(HttpStatus.FOUND).location(URI.create(targetUrl)).build();
        }
    }

    private ResponseEntity<Void> errorRedirect(String message) {
        String redirectUrl = frontendBaseUrl() + "/auth/callback?error="
                + URLEncoder.encode(message, StandardCharsets.UTF_8);
        return ResponseEntity.status(HttpStatus.FOUND)
                .location(URI.create(redirectUrl))
                .build();
    }

    private String frontendBaseUrl() {
        String configured = properties.getFrontendUrl();
        if (configured == null || configured.isBlank()) {
            return "http://localhost:5173";
        }

        String normalized = configured.trim();
        if (!normalized.startsWith("http://") && !normalized.startsWith("https://")) {
            normalized = "https://" + normalized;
        }
        try {
            URI uri = URI.create(normalized);
            if (uri.getHost() != null && !uri.getHost().contains(".")
                    && uri.getHost().equals("forgeos-frontend")) {
                normalized = "https://forgeos-frontend.onrender.com";
            }
        } catch (IllegalArgumentException ignored) {
            return "https://forgeos-frontend.onrender.com";
        }
        return normalized.replaceAll("/+$", "");
    }

    public record OAuthCallbackResponse(String ticket) {
    }

    public record OAuthUrlResponse(String url) {
    }
}