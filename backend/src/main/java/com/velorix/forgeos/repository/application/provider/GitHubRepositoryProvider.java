package com.velorix.forgeos.repository.application.provider;

import com.velorix.forgeos.repository.domain.RepositoryProviderType;
import org.springframework.stereotype.Component;

@Component
public class GitHubRepositoryProvider implements RepositoryProvider {
    @Override
    public RepositoryProviderType type() {
        return RepositoryProviderType.GITHUB;
    }

    @Override
    public boolean supportsLiveSync() {
        return false;
    }
}
