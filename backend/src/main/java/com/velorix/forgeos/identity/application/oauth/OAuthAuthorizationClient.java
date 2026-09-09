package com.velorix.forgeos.identity.application.oauth;

import java.net.URI;
import java.util.Map;

public interface OAuthAuthorizationClient {

    String providerId();

    boolean isConfigured();

    String buildAuthorizationUrl(String state);

    OAuthUserProfile exchangeCodeForUser(String code);

    default Map<String, String> additionalAuthorizationParameters() {
        return Map.of();
    }
}