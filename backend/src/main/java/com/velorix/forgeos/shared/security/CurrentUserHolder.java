package com.velorix.forgeos.shared.security;

import java.util.Optional;

public final class CurrentUserHolder {

    private static final ThreadLocal<AuthenticatedUser> CURRENT = new ThreadLocal<>();

    private CurrentUserHolder() {
    }

    public static void set(AuthenticatedUser user) {
        CURRENT.set(user);
    }

    public static Optional<AuthenticatedUser> current() {
        return Optional.ofNullable(CURRENT.get());
    }

    public static AuthenticatedUser require() {
        return current().orElseThrow(() -> new IllegalStateException("Authenticated user is required"));
    }

    public static void clear() {
        CURRENT.remove();
    }
}
