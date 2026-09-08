package com.velorix.forgeos.identity.application.oauth;

public record OAuthUserProfile(
        String providerSubject,
        String email,
        String displayName
) {
}   