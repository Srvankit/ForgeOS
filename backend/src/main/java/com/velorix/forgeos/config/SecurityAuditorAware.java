package com.velorix.forgeos.config;

import com.velorix.forgeos.shared.security.CurrentUserHolder;
import org.springframework.data.domain.AuditorAware;

import java.util.Optional;
import java.util.UUID;

public class SecurityAuditorAware implements AuditorAware<UUID> {

    @Override
    public Optional<UUID> getCurrentAuditor() {
        return CurrentUserHolder.current().map(user -> user.userId());
    }
}
