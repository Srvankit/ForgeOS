package com.velorix.forgeos.integration.webhook;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.velorix.forgeos.analytics.domain.VcsEvent;
import com.velorix.forgeos.analytics.infrastructure.VcsEventRepository;
import com.velorix.forgeos.deployment.application.DeploymentApplicationService;
import com.velorix.forgeos.deployment.domain.DeploymentStatus;
import com.velorix.forgeos.repository.domain.CodeRepository;
import com.velorix.forgeos.repository.infrastructure.CodeRepositoryPersistence;
import com.velorix.forgeos.shared.audit.AuditEvent;
import com.velorix.forgeos.shared.audit.AuditService;
import com.velorix.forgeos.shared.events.WorkspaceEvent;
import com.velorix.forgeos.shared.events.WorkspaceEventBroadcaster;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class GitHubEventIngestionService {

    private static final Logger log = LoggerFactory.getLogger(GitHubEventIngestionService.class);

    private final ObjectMapper objectMapper;
    private final CodeRepositoryPersistence repositoryPersistence;
    private final VcsEventRepository vcsEventRepository;
    private final DeploymentApplicationService deploymentApplicationService;
    private final AuditService auditService;
    private final WorkspaceEventBroadcaster broadcaster;

    public GitHubEventIngestionService(
            ObjectMapper objectMapper,
            CodeRepositoryPersistence repositoryPersistence,
            VcsEventRepository vcsEventRepository,
            DeploymentApplicationService deploymentApplicationService,
            AuditService auditService,
            WorkspaceEventBroadcaster broadcaster
    ) {
        this.objectMapper = objectMapper;
        this.repositoryPersistence = repositoryPersistence;
        this.vcsEventRepository = vcsEventRepository;
        this.deploymentApplicationService = deploymentApplicationService;
        this.auditService = auditService;
        this.broadcaster = broadcaster;
    }

    @Transactional
    public void process(String deliveryId, String eventType, String payload) {
        try {
            JsonNode root = objectMapper.readTree(payload);
            Optional<CodeRepository> repoOpt = resolveRepository(root);

            if (repoOpt.isEmpty()) {
                log.info("Received GitHub event {} (delivery: {}) for unlinked repository.", eventType, deliveryId);
                return;
            }

            CodeRepository repository = repoOpt.get();
            UUID workspaceId = repository.getWorkspaceId();

            if ("push".equalsIgnoreCase(eventType)) {
                handlePush(root, repository, deliveryId);
            } else if ("pull_request".equalsIgnoreCase(eventType)) {
                handlePullRequest(root, repository, deliveryId);
            } else if ("workflow_run".equalsIgnoreCase(eventType) || "deployment_status".equalsIgnoreCase(eventType)) {
                handleWorkflowRun(root, repository, deliveryId);
            } else if ("ping".equalsIgnoreCase(eventType)) {
                log.info("Handled ping event from repository: {}", repository.getName());
            } else {
                log.debug("Unhandled event type {} for workspace {}", eventType, workspaceId);
            }
        } catch (Exception e) {
            log.error("Failed to parse and process GitHub webhook event {}: {}", deliveryId, e.getMessage(), e);
        }
    }

    private Optional<CodeRepository> resolveRepository(JsonNode root) {
        JsonNode repoNode = root.get("repository");
        if (repoNode == null || repoNode.isNull()) {
            return Optional.empty();
        }

        String fullName = repoNode.path("full_name").asText(null);
        if (fullName != null && !fullName.isBlank()) {
            Optional<CodeRepository> match = repositoryPersistence.findFirstByProviderIdentifierIgnoreCase(fullName);
            if (match.isPresent()) return match;
        }

        String name = repoNode.path("name").asText(null);
        if (name != null && !name.isBlank()) {
            return repositoryPersistence.findFirstByNameIgnoreCase(name);
        }

        return Optional.empty();
    }

    private void handlePush(JsonNode root, CodeRepository repository, String deliveryId) {
        UUID workspaceId = repository.getWorkspaceId();
        String ref = root.path("ref").asText("refs/heads/main");
        String branch = ref.replace("refs/heads/", "");

        JsonNode commitsNode = root.path("commits");
        int count = 0;

        if (commitsNode.isArray() && !commitsNode.isEmpty()) {
            for (JsonNode c : commitsNode) {
                String hash = c.path("id").asText("");
                String message = c.path("message").asText("Commit on " + branch);
                String author = c.path("author").path("name").asText(
                        root.path("pusher").path("name").asText("developer")
                );
                String timestampStr = c.path("timestamp").asText(null);
                Instant occurredAt = timestampStr != null ? Instant.parse(timestampStr) : Instant.now();

                VcsEvent vcsEvent = VcsEvent.create(
                        workspaceId,
                        repository.getId(),
                        "COMMIT",
                        author,
                        message,
                        branch,
                        hash,
                        occurredAt
                );
                vcsEventRepository.save(vcsEvent);
                count++;
            }
        } else {
            // Single head commit fallback
            JsonNode headCommit = root.path("head_commit");
            String hash = headCommit.path("id").asText("");
            String message = headCommit.path("message").asText("Pushed changes to " + branch);
            String author = root.path("pusher").path("name").asText("developer");

            VcsEvent vcsEvent = VcsEvent.create(
                    workspaceId,
                    repository.getId(),
                    "COMMIT",
                    author,
                    message,
                    branch,
                    hash,
                    Instant.now()
            );
            vcsEventRepository.save(vcsEvent);
            count = 1;
        }

        auditService.record(new AuditEvent(
                null,
                workspaceId,
                "repository.push",
                "Repository",
                repository.getName(),
                deliveryId,
                Map.of("branch", branch, "commits", count)
        ));

        broadcaster.broadcast(
                workspaceId,
                WorkspaceEvent.of(
                        "VCS_PUSH",
                        workspaceId,
                        "New commits pushed to " + repository.getName() + " (" + branch + ")",
                        Map.of(
                                "repository", repository.getName(),
                                "branch", branch,
                                "commitsCount", count
                        )
                )
        );
    }

    private void handlePullRequest(JsonNode root, CodeRepository repository, String deliveryId) {
        UUID workspaceId = repository.getWorkspaceId();
        String action = root.path("action").asText("updated");
        JsonNode pr = root.path("pull_request");
        String title = pr.path("title").asText("Pull Request");
        String author = pr.path("user").path("login").asText("developer");
        String branch = pr.path("head").path("ref").asText("feature");
        int number = root.path("number").asInt(1);

        VcsEvent vcsEvent = VcsEvent.create(
                workspaceId,
                repository.getId(),
                "PULL_REQUEST",
                author,
                "PR #" + number + " (" + action + "): " + title,
                branch,
                "",
                Instant.now()
        );
        vcsEventRepository.save(vcsEvent);

        auditService.record(new AuditEvent(
                null,
                workspaceId,
                "repository.pull_request",
                "Repository",
                repository.getName(),
                deliveryId,
                Map.of("action", action, "number", number, "title", title)
        ));

        broadcaster.broadcast(
                workspaceId,
                WorkspaceEvent.of(
                        "PULL_REQUEST",
                        workspaceId,
                        "PR #" + number + " " + action + ": " + title,
                        Map.of("action", action, "number", number, "title", title)
                )
        );
    }

    private void handleWorkflowRun(JsonNode root, CodeRepository repository, String deliveryId) {
        UUID workspaceId = repository.getWorkspaceId();
        JsonNode workflowRun = root.has("workflow_run") ? root.path("workflow_run") : root;

        String conclusion = workflowRun.path("conclusion").asText("success");
        DeploymentStatus status = "success".equalsIgnoreCase(conclusion)
                ? DeploymentStatus.SUCCESS
                : DeploymentStatus.FAILED;

        String commitHash = workflowRun.path("head_sha").asText("");
        String workflowName = workflowRun.path("name").asText(repository.getName() + "-ci");
        String env = workflowName.toLowerCase().contains("prod") ? "Production" : "Staging";

        Instant start = Instant.now();
        Instant end = Instant.now();
        if (workflowRun.has("run_started_at")) {
            start = Instant.parse(workflowRun.path("run_started_at").asText());
        }
        if (workflowRun.has("updated_at")) {
            end = Instant.parse(workflowRun.path("updated_at").asText());
        }
        int duration = (int) Math.max(15, Duration.between(start, end).getSeconds());

        deploymentApplicationService.recordDeployment(
                workspaceId,
                repository.getProjectId(),
                repository.getName(),
                env,
                commitHash,
                status,
                duration,
                end
        );

        auditService.record(new AuditEvent(
                null,
                workspaceId,
                "deployment.completed",
                "Deployment",
                workflowName,
                deliveryId,
                Map.of("environment", env, "status", status.name(), "durationSeconds", duration)
        ));

        broadcaster.broadcast(
                workspaceId,
                WorkspaceEvent.of(
                        "DEPLOYMENT_COMPLETED",
                        workspaceId,
                        "Deployment finished: " + repository.getName() + " [" + status.name() + "]",
                        Map.of(
                                "environment", env,
                                "status", status.name(),
                                "durationSeconds", duration
                        )
                )
        );
    }
}
