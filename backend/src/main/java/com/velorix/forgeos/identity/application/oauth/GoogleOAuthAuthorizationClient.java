package com.velorix.forgeos.identity.application.oauth;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.velorix.forgeos.config.ForgeOsProperties;
import com.velorix.forgeos.identity.domain.ExternalIdentityProvider;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.util.Map;

@Component("googleOAuthAuthorizationClient")
public class GoogleOAuthAuthorizationClient implements OAuthAuthorizationClient, OAuthProvider {

    private static final String AUTHORIZATION_ENDPOINT =
            "https://accounts.google.com/o/oauth2/v2/auth";

    private static final String TOKEN_ENDPOINT =
            "https://oauth2.googleapis.com/token";

    private static final String USER_INFO_ENDPOINT =
            "https://openidconnect.googleapis.com/v1/userinfo";

    private final ForgeOsProperties properties;
    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public GoogleOAuthAuthorizationClient(
            ForgeOsProperties properties,
            RestClient.Builder restClientBuilder,
            ObjectMapper objectMapper
    ) {
        this.properties = properties;
        this.restClient = restClientBuilder.build();
        this.objectMapper = objectMapper;
    }

    @Override
    public String providerId() {
        return "google";
    }

    @Override
    public ExternalIdentityProvider provider() {
        return ExternalIdentityProvider.GOOGLE;
    }

    @Override
    public boolean isConfigured() {
        ForgeOsProperties.Provider provider = properties.getOauth().getGoogle();
        return provider.isConfigured()
                && provider.getRedirectUri().endsWith("/api/v1/auth/oauth/google/callback");
    }

    @Override
    public String buildAuthorizationUrl(String state) {
        ForgeOsProperties.Provider provider = properties.getOauth().getGoogle();

        return UriComponentsBuilder
                .fromUriString(AUTHORIZATION_ENDPOINT)
                .queryParam("client_id", provider.getClientId())
                .queryParam("redirect_uri", provider.getRedirectUri())
                .queryParam("response_type", "code")
                .queryParam("scope", "openid profile email")
                .queryParam("state", state)
                .queryParam("access_type", "offline")
                .queryParam("prompt", "select_account")
                .build()
                .encode()
                .toUriString();
    }

    @Override
    public OAuthUserProfile exchangeCodeForUser(String code) {
        ForgeOsProperties.Provider provider = properties.getOauth().getGoogle();

        LinkedMultiValueMap<String, String> form =
                new LinkedMultiValueMap<>();

        form.add("client_id", provider.getClientId());
        form.add("client_secret", provider.getClientSecret());
        form.add("code", code);
        form.add("grant_type", "authorization_code");
        form.add("redirect_uri", provider.getRedirectUri());

        JsonNode tokenResponse = restClient
                .post()
                .uri(TOKEN_ENDPOINT)
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .header("Accept", MediaType.APPLICATION_JSON_VALUE)
                .body(form)
                .retrieve()
                .body(JsonNode.class);

        if (tokenResponse == null
                || tokenResponse.get("access_token") == null
                || tokenResponse.get("access_token").asText().isBlank()) {
            throw new OAuthAuthenticationException(
                    "Google token exchange failed."
            );
        }

        String accessToken =
                tokenResponse.get("access_token").asText();

        JsonNode profile = restClient
                .get()
                .uri(USER_INFO_ENDPOINT)
                .headers(headers -> headers.setBearerAuth(accessToken))
                .retrieve()
                .body(JsonNode.class);

        if (profile == null) {
            throw new OAuthAuthenticationException(
                    "Google user profile could not be retrieved."
            );
        }

        String subject = text(profile, "sub");
        String email = text(profile, "email");
        String displayName = text(profile, "name");

        if (subject == null || subject.isBlank()) {
            throw new OAuthAuthenticationException(
                    "Google account identifier is missing."
            );
        }

        if (email == null || email.isBlank()) {
            throw new OAuthAuthenticationException(
                    "Google account email is missing."
            );
        }

        if (displayName == null || displayName.isBlank()) {
            displayName = email;
        }

        return new OAuthUserProfile(
                subject,
                email.toLowerCase(),
                displayName
        );
    }

    private String text(JsonNode node, String field) {
        JsonNode value = node.get(field);
        return value == null || value.isNull()
                ? null
                : value.asText();
    }

    @Override
    public Map<String, String> additionalAuthorizationParameters() {
        return Map.of(
                "access_type", "offline",
                "prompt", "select_account"
        );
    }
}