package com.velorix.forgeos.identity.api;

import jakarta.validation.constraints.NotBlank;

public record OAuthExchangeRequest(
        @NotBlank String ticket
) {
}