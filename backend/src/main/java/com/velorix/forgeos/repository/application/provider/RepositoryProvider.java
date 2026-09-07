package com.velorix.forgeos.repository.application.provider;

import com.velorix.forgeos.repository.domain.RepositoryProviderType;

/**
 * Provider-agnostic repository integration. GitHub is the first implementation target.
 */
public interface RepositoryProvider {
    RepositoryProviderType type();

    boolean supportsLiveSync();
}
