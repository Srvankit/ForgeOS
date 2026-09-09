package com.velorix.forgeos.identity.application.oauth;

import com.velorix.forgeos.identity.domain.ExternalIdentityProvider;

import java.net.URI;

public interface OAuthProvider extends OAuthAuthorizationClient {

    ExternalIdentityProvider provider();

    default URI authorizationUri(String state) {
        return URI.create(buildAuthorizationUrl(state));
    }

    default OAuthUserProfile exchangeCode(String code) {
        return exchangeCodeForUser(code);
    }
}