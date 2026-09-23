package com.velorix.forgeos.identity.application.oauth;

import com.fasterxml.jackson.databind.JsonNode;
import com.velorix.forgeos.config.ForgeOsProperties;
import com.velorix.forgeos.identity.domain.ExternalIdentityProvider;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;

@Component("githubOAuthAuthorizationClient")
public class GitHubOAuthAuthorizationClient implements OAuthAuthorizationClient, OAuthProvider {

    private static final String AUTHORIZATION_ENDPOINT =
            "https://github.com/login/oauth/authorize";

    private static final String TOKEN_ENDPOINT =
            "https://github.com/login/oauth/access_token";

    private static final String USER_ENDPOINT =
            "https://api.github.com/user";

    private static final String EMAILS_ENDPOINT =
            "https://api.github.com/user/emails";

    private final ForgeOsProperties properties;
    private final RestClient restClient;

    public GitHubOAuthAuthorizationClient(
            ForgeOsProperties properties,
            RestClient.Builder restClientBuilder
    ) {
        this.properties = properties;
        this.restClient = restClientBuilder.build();
    }

    @Override
    public String providerId() {
        return "github";
    }

    @Override
    public ExternalIdentityProvider provider() {
        return ExternalIdentityProvider.GITHUB;
    }

    @Override
    public boolean isConfigured() {
        ForgeOsProperties.Provider provider = properties.getOauth().getGithub();
        return provider.isConfigured()
                && provider.getRedirectUri().endsWith("/api/v1/auth/oauth/github/callback");
    }

    @Override
    public String buildAuthorizationUrl(String state) {
        ForgeOsProperties.Provider provider =
                properties.getOauth().getGithub();

        return UriComponentsBuilder
                .fromUriString(AUTHORIZATION_ENDPOINT)
                .queryParam("client_id", provider.getClientId())
                .queryParam("redirect_uri", provider.getRedirectUri())
                .queryParam("scope", "read:user user:email repo")
                .queryParam("state", state)
                .build()
                .encode()
                .toUriString();
    }

    @Override
    public OAuthUserProfile exchangeCodeForUser(String code) {
        ForgeOsProperties.Provider provider =
                properties.getOauth().getGithub();

        LinkedMultiValueMap<String, String> form =
                new LinkedMultiValueMap<>();

        form.add("client_id", provider.getClientId());
        form.add("client_secret", provider.getClientSecret());
        form.add("code", code);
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
                    "GitHub token exchange failed."
            );
        }

        String accessToken =
                tokenResponse.get("access_token").asText();

        JsonNode profile = restClient
                .get()
                .uri(USER_ENDPOINT)
                .headers(headers -> {
                    headers.setBearerAuth(accessToken);
                    headers.set("Accept", "application/vnd.github+json");
                    headers.set("X-GitHub-Api-Version", "2022-11-28");
                })
                .retrieve()
                .body(JsonNode.class);

        if (profile == null) {
            throw new OAuthAuthenticationException(
                    "GitHub user profile could not be retrieved."
            );
        }

        String subject = text(profile, "id");
        String email = text(profile, "email");
        String displayName = text(profile, "name");
        String login = text(profile, "login");

        if (subject == null || subject.isBlank()) {
            throw new OAuthAuthenticationException(
                    "GitHub account identifier is missing."
            );
        }

        if (email == null || email.isBlank()) {
            email = loadPrimaryEmail(accessToken);
        }

        if (email == null || email.isBlank()) {
            throw new OAuthAuthenticationException(
                    "GitHub account email could not be determined."
            );
        }

        if (displayName == null || displayName.isBlank()) {
            displayName = login;
        }

        if (displayName == null || displayName.isBlank()) {
            displayName = email;
        }

        return new OAuthUserProfile(
                subject,
                email.toLowerCase(),
                displayName,
                accessToken
        );
    }

    private String loadPrimaryEmail(String accessToken) {
        JsonNode emails = restClient
                .get()
                .uri(EMAILS_ENDPOINT)
                .headers(headers -> {
                    headers.setBearerAuth(accessToken);
                    headers.set("Accept", "application/vnd.github+json");
                    headers.set("X-GitHub-Api-Version", "2022-11-28");
                })
                .retrieve()
                .body(JsonNode.class);

        if (emails == null || !emails.isArray()) {
            return null;
        }

        for (JsonNode emailNode : emails) {
            boolean primary = emailNode.path("primary").asBoolean(false);
            boolean verified = emailNode.path("verified").asBoolean(false);

            if (primary && verified) {
                String email = text(emailNode, "email");

                if (email != null && !email.isBlank()) {
                    return email;
                }
            }
        }

        return null;
    }

    private String text(JsonNode node, String field) {
        JsonNode value = node.get(field);
        return value == null || value.isNull()
                ? null
                : value.asText();
    }
}