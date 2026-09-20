package com.velorix.forgeos.identity.application.oauth;

public record OAuthUserProfile(
        String providerSubject,
        String email,
        String displayName,
        String accessToken
) {
    public OAuthUserProfile(String providerSubject, String email, String displayName) {
        this(providerSubject, email, displayName, null);
    }
}