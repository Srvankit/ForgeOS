package com.velorix.forgeos.identity.application.oauth;

/**
 * Boundary for future Google and GitHub OAuth. Not a live identity flow in this phase.
 */
public interface OAuthAuthorizationClient {
    String providerId();

    boolean isConfigured();
}
