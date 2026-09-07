package com.velorix.forgeos.shared.security;

import java.util.UUID;

public record AuthenticatedUser(UUID userId, String email) {
}
