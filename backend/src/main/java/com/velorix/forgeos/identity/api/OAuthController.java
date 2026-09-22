package com.velorix.forgeos.identity.api;

import com.velorix.forgeos.config.ForgeOsProperties;
import com.velorix.forgeos.identity.application.oauth.OAuthAuthenticationService;
import com.velorix.forgeos.identity.application.oauth.OAuthAuthorizationClient;
import com.velorix.forgeos.identity.application.oauth.OAuthLoginStateService;
import com.velorix.forgeos.identity.application.oauth.OAuthUserProfile;
import com.velorix.forgeos.identity.domain.ExternalIdentityProvider;
import com.velorix.forgeos.shared.api.ApiVersions;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

@RestController
@RequestMapping(ApiVersions.V1 + "/auth/oauth")
@Tag(name = "OAuth")
public class OAuthController {

    private static final Logger log = LoggerFactory.getLogger(OAuthController.class);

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
    public ResponseEntity<?> google(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam(required = false, defaultValue = "false") boolean link,
            HttpServletRequest request
    ) {
        if (!googleClient.isConfigured()) {
            return handleNotConfigured("Google", request);
        }

        UUID linkUserId = (user != null || link) && user != null ? user.userId() : null;
        String state = stateService.create("google", linkUserId);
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
    public ResponseEntity<?> github(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam(required = false, defaultValue = "false") boolean link,
            HttpServletRequest request
    ) {
        if (!githubClient.isConfigured()) {
            return handleNotConfigured("GitHub", request);
        }

        UUID linkUserId = (user != null || link) && user != null ? user.userId() : null;
        String state = stateService.create("github", linkUserId);
        String authorizationUrl = githubClient.buildAuthorizationUrl(state);

        String accept = request != null ? request.getHeader(HttpHeaders.ACCEPT) : null;
        if (accept != null && accept.contains("application/json") && !accept.contains("text/html")) {
            return ResponseEntity.ok(new OAuthUrlResponse(authorizationUrl));
        }

        return ResponseEntity.status(HttpStatus.FOUND)
                .location(URI.create(authorizationUrl))
                .build();
    }

    private ResponseEntity<?> handleNotConfigured(String provider, HttpServletRequest request) {
        String msg = provider + " OAuth is not configured on the backend. Set FORGEOS_OAUTH_" + provider.toUpperCase() + "_CLIENT_ID and FORGEOS_OAUTH_" + provider.toUpperCase() + "_CLIENT_SECRET in backend environment variables.";
        String accept = request != null ? request.getHeader(HttpHeaders.ACCEPT) : null;
        if (accept != null && accept.contains("application/json") && !accept.contains("text/html")) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new OAuthErrorResponse("NOT_CONFIGURED", msg));
        }
        return errorRedirect(msg);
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
            OAuthLoginStateService.StateEntry stateEntry = stateService.consume(state);
            String provider = stateEntry.provider();
            UUID linkUserId = stateEntry.linkUserId();

            OAuthAuthorizationClient client;
            if ("google".equals(provider)) {
                client = googleClient;
            } else if ("github".equals(provider)) {
                client = githubClient;
            } else {
                throw new IllegalArgumentException("Unsupported OAuth provider: " + provider);
            }

            if (!client.isConfigured()) {
                throw new IllegalStateException("OAuth provider " + provider + " is not configured.");
            }

            OAuthUserProfile profile = client.exchangeCodeForUser(code);

            ExternalIdentityProvider identityProvider = "google".equals(provider)
                    ? ExternalIdentityProvider.GOOGLE
                    : ExternalIdentityProvider.GITHUB;

            if (linkUserId != null) {
                // Link account to existing logged-in user
                log.info("Linking {} OAuth identity to user {}", provider, linkUserId);
                authenticationService.linkAccount(linkUserId, identityProvider, profile);

                String accept = request.getHeader(HttpHeaders.ACCEPT);
                if (accept != null && accept.contains("application/json") && !accept.contains("text/html")) {
                    return ResponseEntity.ok(new OAuthLinkResponse("LINKED", provider));
                }

                String targetUrl = frontendBase + "/repositories?connected=" + URLEncoder.encode(provider, StandardCharsets.UTF_8);
                return ResponseEntity.status(HttpStatus.FOUND).location(URI.create(targetUrl)).build();
            } else {
                // Normal login or signup
                String ticket = authenticationService.authenticate(identityProvider, profile);

                String accept = request.getHeader(HttpHeaders.ACCEPT);
                if (accept != null && accept.contains("application/json") && !accept.contains("text/html")) {
                    return ResponseEntity.ok(new OAuthCallbackResponse(ticket));
                }

                String targetUrl = frontendBase + "/auth/callback?ticket=" + URLEncoder.encode(ticket, StandardCharsets.UTF_8);
                return ResponseEntity.status(HttpStatus.FOUND).location(URI.create(targetUrl)).build();
            }
        } catch (Exception ex) {
            log.error("OAuth callback processing error: {}", ex.getMessage(), ex);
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

    public record OAuthCallbackResponse(String ticket) {}
    public record OAuthLinkResponse(String status, String provider) {}
    public record OAuthUrlResponse(String url) {}
    public record OAuthErrorResponse(String code, String message) {}
}