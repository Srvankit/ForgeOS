package com.velorix.forgeos.repository.application;

import com.fasterxml.jackson.databind.JsonNode;
import com.velorix.forgeos.identity.domain.ExternalIdentity;
import com.velorix.forgeos.identity.domain.ExternalIdentityProvider;
import com.velorix.forgeos.identity.infrastructure.ExternalIdentityRepository;
import com.velorix.forgeos.repository.domain.CodeRepository;
import com.velorix.forgeos.repository.domain.RepositoryProviderType;
import com.velorix.forgeos.repository.infrastructure.CodeRepositoryPersistence;
import com.velorix.forgeos.shared.exception.AccessDeniedException;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.shared.security.TokenEncryptionService;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.UUID;
import java.util.stream.StreamSupport;

@Service
public class GitHubRepositoryService {

    private static final Logger log = LoggerFactory.getLogger(GitHubRepositoryService.class);

    private final ExternalIdentityRepository identities;
    private final CodeRepositoryPersistence repositories;
    private final WorkspaceAccessService workspaceAccess;
    private final RepositoryApplicationService repositoryApplication;
    private final TokenEncryptionService tokenEncryption;
    private final RestClient restClient;

    public GitHubRepositoryService(
            ExternalIdentityRepository identities,
            CodeRepositoryPersistence repositories,
            WorkspaceAccessService workspaceAccess,
            RepositoryApplicationService repositoryApplication,
            TokenEncryptionService tokenEncryption,
            RestClient.Builder restClientBuilder
    ) {
        this.identities = identities;
        this.repositories = repositories;
        this.workspaceAccess = workspaceAccess;
        this.repositoryApplication = repositoryApplication;
        this.tokenEncryption = tokenEncryption;
        this.restClient = restClientBuilder.baseUrl("https://api.github.com").build();
    }

    public record AvailableRepository(
            long id, String name, String fullName, String htmlUrl,
            String defaultBranch, boolean privateRepository, int stars, int forks
    ) {}

    @Transactional(readOnly = true)
    public List<AvailableRepository> list(AuthenticatedUser user, UUID workspaceId) {
        workspaceAccess.requireMembership(user, workspaceId);
        ExternalIdentity identity = githubIdentity(user);

        try {
            JsonNode response = restClient.get()
                    .uri("/user/repos?per_page=100&sort=updated&type=all")
                    .headers(headers -> githubHeaders(headers, identity))
                    .retrieve()
                    .body(JsonNode.class);

            if (response == null || !response.isArray()) {
                return List.of();
            }

            return StreamSupport.stream(response.spliterator(), false)
                    .map(this::toAvailableRepository)
                    .toList();
        } catch (HttpClientErrorException.Unauthorized unauthorized) {
            log.warn("GitHub access token expired for user {}", user.userId());
            throw new AccessDeniedException("GitHub access token has expired or was revoked. Please reconnect GitHub.");
        } catch (Exception ex) {
            log.error("Failed to list GitHub repositories for user {}: {}", user.userId(), ex.getMessage());
            throw new AccessDeniedException("Unable to fetch repositories from GitHub: " + ex.getMessage());
        }
    }

    @Transactional
    public CodeRepository connect(
            AuthenticatedUser user, UUID workspaceId, UUID projectId, String githubRepositoryId
    ) {
        workspaceAccess.requireMembership(user, workspaceId);
        ExternalIdentity identity = githubIdentity(user);

        try {
            JsonNode repository = restClient.get()
                    .uri("/repositories/" + githubRepositoryId)
                    .headers(headers -> githubHeaders(headers, identity))
                    .retrieve()
                    .body(JsonNode.class);

            if (repository == null || repository.path("id").isMissingNode()) {
                throw new AccessDeniedException("The selected GitHub repository is not accessible.");
            }

            String fullName = repository.path("full_name").asText();
            String name = repository.path("name").asText();
            String htmlUrl = repository.path("html_url").asText();
            String defaultBranch = repository.path("default_branch").asText("main");

            return repositories.findByWorkspaceIdAndProviderIdentifierIgnoreCase(workspaceId, fullName)
                    .orElseGet(() -> repositoryApplication.register(
                            user, workspaceId, projectId,
                            name,
                            htmlUrl,
                            defaultBranch,
                            RepositoryProviderType.GITHUB,
                            fullName
                    ));
        } catch (HttpClientErrorException.Unauthorized unauthorized) {
            log.warn("GitHub access token expired while connecting repository for user {}", user.userId());
            throw new AccessDeniedException("GitHub access token has expired. Please reconnect GitHub.");
        } catch (AccessDeniedException ade) {
            throw ade;
        } catch (Exception ex) {
            log.error("Failed to connect GitHub repository {} for user {}: {}", githubRepositoryId, user.userId(), ex.getMessage());
            throw new AccessDeniedException("Failed to connect GitHub repository: " + ex.getMessage());
        }
    }

    public boolean isConnected(AuthenticatedUser user) {
        if (user == null) return false;
        return identities.findByUserIdAndProvider(user.userId(), ExternalIdentityProvider.GITHUB)
                .filter(i -> i.getEncryptedAccessToken() != null && !i.getEncryptedAccessToken().isBlank())
                .isPresent();
    }

    private ExternalIdentity githubIdentity(AuthenticatedUser user) {
        return identities.findByUserIdAndProvider(user.userId(), ExternalIdentityProvider.GITHUB)
                .filter(identity -> identity.getEncryptedAccessToken() != null && !identity.getEncryptedAccessToken().isBlank())
                .orElseThrow(() -> new AccessDeniedException(
                        "Connect GitHub with OAuth before selecting a repository."
                ));
    }

    private void githubHeaders(org.springframework.http.HttpHeaders headers, ExternalIdentity identity) {
        String token = tokenEncryption.decrypt(identity.getEncryptedAccessToken());
        headers.setBearerAuth(token);
        headers.set("Accept", "application/vnd.github+json");
        headers.set("X-GitHub-Api-Version", "2022-11-28");
    }

    private AvailableRepository toAvailableRepository(JsonNode node) {
        return new AvailableRepository(
                node.path("id").asLong(),
                node.path("name").asText(),
                node.path("full_name").asText(),
                node.path("html_url").asText(),
                node.path("default_branch").asText("main"),
                node.path("private").asBoolean(false),
                node.path("stargazers_count").asInt(),
                node.path("forks_count").asInt()
        );
    }
}
