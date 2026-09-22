package com.velorix.forgeos.identity.api;

import com.velorix.forgeos.config.ForgeOsProperties;
import com.velorix.forgeos.identity.application.oauth.OAuthAuthenticationService;
import com.velorix.forgeos.identity.application.oauth.OAuthAuthorizationClient;
import com.velorix.forgeos.identity.application.oauth.OAuthLoginStateService;
import com.velorix.forgeos.identity.application.oauth.OAuthUserProfile;
import com.velorix.forgeos.identity.domain.ExternalIdentityProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.io.IOException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OAuthControllerTest {

    @Mock
    private OAuthAuthorizationClient googleClient;
    @Mock
    private OAuthAuthorizationClient githubClient;
    @Mock
    private OAuthLoginStateService stateService;
    @Mock
    private OAuthAuthenticationService authenticationService;

    private ForgeOsProperties properties;
    private OAuthController controller;

    @BeforeEach
    void setUp() {
        properties = new ForgeOsProperties();
        properties.setFrontendUrl("http://localhost:5173");

        controller = new OAuthController(
                googleClient,
                githubClient,
                stateService,
                authenticationService,
                properties
        );
    }

    @Test
    void startsGitHubOAuthFlow() {
        when(githubClient.isConfigured()).thenReturn(true);
        when(stateService.create("github")).thenReturn("state-123");
        when(githubClient.buildAuthorizationUrl("state-123"))
                .thenReturn("https://github.com/login/oauth/authorize?client_id=123&state=state-123");

        ResponseEntity<?> result = controller.github(new MockHttpServletRequest());

        assertThat(result.getStatusCode()).isEqualTo(HttpStatus.FOUND);
        assertThat(result.getHeaders().getLocation()).hasToString("https://github.com/login/oauth/authorize?client_id=123&state=state-123");
    }

    @Test
    void startsGoogleOAuthFlow() {
        when(googleClient.isConfigured()).thenReturn(true);
        when(stateService.create("google")).thenReturn("state-abc");
        when(googleClient.buildAuthorizationUrl("state-abc"))
                .thenReturn("https://accounts.google.com/o/oauth2/v2/auth?client_id=xyz&state=state-abc");

        ResponseEntity<?> result = controller.google(new MockHttpServletRequest());

        assertThat(result.getStatusCode()).isEqualTo(HttpStatus.FOUND);
        assertThat(result.getHeaders().getLocation()).hasToString("https://accounts.google.com/o/oauth2/v2/auth?client_id=xyz&state=state-abc");
    }

    @Test
    void startsGoogleOAuthFlowWithJsonResponseWhenAcceptHeaderPresent() {
        when(googleClient.isConfigured()).thenReturn(true);
        when(stateService.create("google")).thenReturn("state-abc");
        when(googleClient.buildAuthorizationUrl("state-abc"))
                .thenReturn("https://accounts.google.com/o/oauth2/v2/auth?client_id=xyz&state=state-abc");

        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("Accept", "application/json");

        ResponseEntity<?> result = controller.google(request);

        assertThat(result.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(result.getBody()).isEqualTo(new OAuthController.OAuthUrlResponse("https://accounts.google.com/o/oauth2/v2/auth?client_id=xyz&state=state-abc"));
    }

    @Test
    void completesCallbackAndRedirectsWithTicket() throws IOException {
        when(stateService.consume("state-123")).thenReturn("github");
        when(githubClient.isConfigured()).thenReturn(true);
        when(githubClient.exchangeCodeForUser("code-456")).thenReturn(
                new OAuthUserProfile("gh-123", "octo@github.com", "Octo Dev")
        );
        when(authenticationService.authenticate(eq(ExternalIdentityProvider.GITHUB), any()))
                .thenReturn("ticket-789");

        MockHttpServletRequest request = new MockHttpServletRequest();
        MockHttpServletResponse response = new MockHttpServletResponse();

        ResponseEntity<?> result = controller.callback("code-456", "state-123", null, request, response);

        assertThat(result.getStatusCode()).isEqualTo(HttpStatus.FOUND);
        assertThat(result.getHeaders().getLocation()).isNotNull();
        assertThat(result.getHeaders().getLocation().toString()).contains("http://localhost:5173/auth/callback?ticket=ticket-789");
    }

    @Test
    void returnsErrorRedirectWhenOAuthErrorParameterReceived() throws IOException {
        MockHttpServletRequest request = new MockHttpServletRequest();
        MockHttpServletResponse response = new MockHttpServletResponse();

        ResponseEntity<?> result = controller.callback(null, null, "access_denied", request, response);

        assertThat(result.getStatusCode()).isEqualTo(HttpStatus.FOUND);
        assertThat(result.getHeaders().getLocation()).isNotNull();
        assertThat(result.getHeaders().getLocation().toString()).contains("http://localhost:5173/auth/callback?error=access_denied");
    }

    @Test
    void normalizesRenderFrontendHostBeforeRedirecting() throws IOException {
        properties.setFrontendUrl("forgeos-frontend.onrender.com/");
        when(stateService.consume("state-123")).thenReturn("github");
        when(githubClient.isConfigured()).thenReturn(true);
        when(githubClient.exchangeCodeForUser("code-456")).thenReturn(
                new OAuthUserProfile("gh-123", "octo@github.com", "Octo Dev")
        );
        when(authenticationService.authenticate(eq(ExternalIdentityProvider.GITHUB), any()))
                .thenReturn("ticket-789");

        ResponseEntity<?> result = controller.callback(
                "code-456",
                "state-123",
                null,
                new MockHttpServletRequest(),
                new MockHttpServletResponse()
        );

        assertThat(result.getHeaders().getLocation()).isNotNull();
        assertThat(result.getHeaders().getLocation().toString())
                .startsWith("https://forgeos-frontend.onrender.com/auth/callback");
    }

    @Test
    void normalizesHostOnlyFrontendServiceName() throws IOException {
        properties.setFrontendUrl("forgeos-frontend");

        ResponseEntity<?> result = controller.callback(
                null,
                null,
                "access_denied",
                new MockHttpServletRequest(),
                new MockHttpServletResponse()
        );

        assertThat(result.getHeaders().getLocation()).hasToString(
                "https://forgeos-frontend.onrender.com/auth/callback?error=access_denied"
        );
    }

    @Test
    void redirectsMissingProviderConfigurationToFrontend() {
        when(githubClient.isConfigured()).thenReturn(false);

        ResponseEntity<?> result = controller.github(new MockHttpServletRequest());

        assertThat(result.getStatusCode()).isEqualTo(HttpStatus.FOUND);
        assertThat(result.getHeaders().getLocation()).hasToString(
                "http://localhost:5173/auth/callback?error=GitHub+sign-in+is+not+configured+on+the+backend.+Set+FORGEOS_OAUTH_GITHUB_CLIENT_ID+and+FORGEOS_OAUTH_GITHUB_CLIENT_SECRET+on+the+Render+backend+service%2C+then+redeploy."
        );
    }
}
