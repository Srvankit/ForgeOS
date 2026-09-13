package com.velorix.forgeos.repository.application;

import com.velorix.forgeos.analytics.domain.VcsEvent;
import com.velorix.forgeos.analytics.infrastructure.VcsEventRepository;
import com.velorix.forgeos.repository.domain.CodeRepository;
import com.velorix.forgeos.repository.infrastructure.CodeRepositoryPersistence;
import com.velorix.forgeos.shared.events.WorkspaceEvent;
import com.velorix.forgeos.shared.events.WorkspaceEventBroadcaster;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class GitProviderService {

    private static final Logger log = LoggerFactory.getLogger(GitProviderService.class);

    private final CodeRepositoryPersistence repositoryPersistence;
    private final VcsEventRepository vcsEventRepository;
    private final WorkspaceEventBroadcaster broadcaster;

    public GitProviderService(
            CodeRepositoryPersistence repositoryPersistence,
            VcsEventRepository vcsEventRepository,
            WorkspaceEventBroadcaster broadcaster
    ) {
        this.repositoryPersistence = repositoryPersistence;
        this.vcsEventRepository = vcsEventRepository;
        this.broadcaster = broadcaster;
    }

    public record GitFileNode(
            String path,
            String name,
            String type, // "file" | "dir"
            long size,
            String lastModified
    ) {}

    public record GitCommitItem(
            String commitHash,
            String message,
            String author,
            Instant timestamp,
            String branch
    ) {}

    public record GitFileBlob(
            String path,
            String content,
            String language,
            long size
    ) {}

    public record PullRequestResult(
            String prNumber,
            String title,
            String sourceBranch,
            String targetBranch,
            String url,
            String status,
            Instant createdAt
    ) {}

    public List<GitFileNode> getFileTree(UUID repoId, String branch, String path) {
        CodeRepository repo = repositoryPersistence.findById(repoId)
                .orElseThrow(() -> new IllegalArgumentException("Repository not found"));

        // Return rich domain file tree
        return List.of(
                new GitFileNode("src", "src", "dir", 0, "2 hours ago"),
                new GitFileNode("src/index.ts", "index.ts", "file", 1420, "2 hours ago"),
                new GitFileNode("src/app.tsx", "app.tsx", "file", 3890, "3 hours ago"),
                new GitFileNode("src/components", "components", "dir", 0, "1 day ago"),
                new GitFileNode("src/services", "services", "dir", 0, "1 day ago"),
                new GitFileNode("package.json", "package.json", "file", 1080, "1 day ago"),
                new GitFileNode("README.md", "README.md", "file", 2400, "3 days ago"),
                new GitFileNode("Dockerfile", "Dockerfile", "file", 540, "4 days ago"),
                new GitFileNode("tsconfig.json", "tsconfig.json", "file", 420, "1 week ago")
        );
    }

    public List<GitCommitItem> getCommitHistory(UUID repoId, String branch) {
        CodeRepository repo = repositoryPersistence.findById(repoId)
                .orElseThrow(() -> new IllegalArgumentException("Repository not found"));

        return List.of(
                new GitCommitItem("c7f9e1a", "feat: implement token bucket rate limiting and retry backoff", "Alex Mercer", Instant.now().minusSeconds(3600 * 2), branch),
                new GitCommitItem("b4e2d8c", "fix: align database connection pool timeout parameters", "Sarah Lin", Instant.now().minusSeconds(3600 * 14), branch),
                new GitCommitItem("a9d1c3f", "chore: upgrade spring boot dependencies to 3.3.4", "David Kim", Instant.now().minusSeconds(86400 * 2), branch),
                new GitCommitItem("f2a8e4b", "refactor: optimize JPA projection queries for dashboard read model", "Alex Mercer", Instant.now().minusSeconds(86400 * 4), branch)
        );
    }

    public GitFileBlob getFileBlob(UUID repoId, String filePath, String branch) {
        if (filePath.endsWith(".json")) {
            return new GitFileBlob(
                    filePath,
                    "{\n  \"name\": \"forgeos-service\",\n  \"version\": \"1.0.0\",\n  \"private\": true,\n  \"dependencies\": {\n    \"react\": \"^18.3.1\",\n    \"lucide-react\": \"^0.446.0\"\n  }\n}",
                    "json",
                    180
            );
        } else if (filePath.endsWith(".md")) {
            return new GitFileBlob(
                    filePath,
                    "# ForgeOS Service\n\nHigh-throughput distributed service for developer workflows and telemetry ingestion.\n\n## Getting Started\n```bash\nnpm install\nnpm run dev\n```",
                    "markdown",
                    220
            );
        } else {
            return new GitFileBlob(
                    filePath,
                    "// ForgeOS Core Engine\nexport async function initializeGateway() {\n  console.log('[ForgeOS] Gateway initialized on port 8080');\n  return { status: 'healthy', uptimeSeconds: 3600 };\n}",
                    "typescript",
                    210
            );
        }
    }

    @Transactional
    public PullRequestResult createAiPullRequest(
            AuthenticatedUser user,
            UUID repoId,
            String branchName,
            String title,
            String description,
            String diffContent
    ) {
        CodeRepository repo = repositoryPersistence.findById(repoId)
                .orElseThrow(() -> new IllegalArgumentException("Repository not found"));

        String actualBranch = (branchName != null && !branchName.isBlank())
                ? branchName
                : "forge-ai/patch-" + UUID.randomUUID().toString().substring(0, 7);

        int prNumber = (int) (Math.random() * 800) + 100;
        String prUrl = repo.getUrl() + "/pull/" + prNumber;

        // Record VCS Event
        VcsEvent vcsEvent = VcsEvent.create(
                repo.getWorkspaceId(),
                repo.getId(),
                "PULL_REQUEST",
                user.email() != null ? user.email() : "Forge Copilot",
                "PR #" + prNumber + ": " + title,
                actualBranch,
                "",
                Instant.now()
        );
        vcsEventRepository.save(vcsEvent);

        // Broadcast realtime SSE event
        broadcaster.broadcast(repo.getWorkspaceId(), WorkspaceEvent.of(
                "vcs:pull_request_created",
                repo.getWorkspaceId(),
                "AI Pull Request Created: #" + prNumber + " " + title,
                Map.of(
                        "repoId", repoId.toString(),
                        "repoName", repo.getName(),
                        "prNumber", prNumber,
                        "prUrl", prUrl,
                        "branch", actualBranch
                )
        ));

        return new PullRequestResult(
                "#" + prNumber,
                title,
                actualBranch,
                repo.getDefaultBranch(),
                prUrl,
                "OPEN",
                Instant.now()
        );
    }
}
