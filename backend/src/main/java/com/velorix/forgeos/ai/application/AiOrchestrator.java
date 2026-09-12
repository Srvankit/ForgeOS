package com.velorix.forgeos.ai.application;

import com.velorix.forgeos.ai.domain.AgentTask;
import com.velorix.forgeos.ai.infrastructure.AgentTaskRepository;
import com.velorix.forgeos.analytics.domain.VcsEvent;
import com.velorix.forgeos.analytics.infrastructure.VcsEventRepository;
import com.velorix.forgeos.deployment.domain.Deployment;
import com.velorix.forgeos.deployment.infrastructure.DeploymentRepository;
import com.velorix.forgeos.repository.domain.CodeRepository;
import com.velorix.forgeos.repository.infrastructure.CodeRepositoryPersistence;
import com.velorix.forgeos.shared.audit.AuditEvent;
import com.velorix.forgeos.shared.audit.AuditService;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Enterprise AI Orchestrator providing workspace context enrichment (RAG),
 * resilient dual-mode provider routing, and audit tracking.
 */
@Service
public class AiOrchestrator {

    private final WorkspaceAccessService workspaceAccessService;
    private final CodeRepositoryPersistence repositoryPersistence;
    private final VcsEventRepository vcsEventRepository;
    private final DeploymentRepository deploymentRepository;
    private final AgentTaskRepository agentTaskRepository;
    private final AuditService auditService;
    private final GeminiAiProvider geminiAiProvider;
    private final EmbeddedDomainReasoningEngine embeddedReasoningEngine;

    public AiOrchestrator(
            WorkspaceAccessService workspaceAccessService,
            CodeRepositoryPersistence repositoryPersistence,
            VcsEventRepository vcsEventRepository,
            DeploymentRepository deploymentRepository,
            AgentTaskRepository agentTaskRepository,
            AuditService auditService,
            GeminiAiProvider geminiAiProvider,
            EmbeddedDomainReasoningEngine embeddedReasoningEngine
    ) {
        this.workspaceAccessService = workspaceAccessService;
        this.repositoryPersistence = repositoryPersistence;
        this.vcsEventRepository = vcsEventRepository;
        this.deploymentRepository = deploymentRepository;
        this.agentTaskRepository = agentTaskRepository;
        this.auditService = auditService;
        this.geminiAiProvider = geminiAiProvider;
        this.embeddedReasoningEngine = embeddedReasoningEngine;
    }

    @Transactional
    public AiChatResponse chat(AuthenticatedUser user, UUID workspaceId, AiChatRequest request) {
        workspaceAccessService.requireMembership(user, workspaceId);

        // 1. Build live workspace context (RAG)
        String workspaceContext = buildWorkspaceContext(workspaceId);

        // 2. Prepare system prompt instruction
        String systemInstruction = "You are ForgeOS Intelligence Copilot, an elite DevOps, Cloud Architecture, and Software Engineering assistant.\n"
                + "Provide concise, technically rigorous analysis and actionable recommendations.\n\n"
                + "Live Active Workspace Telemetry & State:\n"
                + workspaceContext;

        // 3. Attempt Gemini API completion, or fall back to Embedded Reasoning Engine
        AiChatResponse response = null;
        if (geminiAiProvider.isConfigured()) {
            Optional<AiChatResponse> geminiResult = geminiAiProvider.complete(
                    request.prompt(),
                    systemInstruction,
                    request.history(),
                    request.model()
            );
            if (geminiResult.isPresent()) {
                response = geminiResult.get();
            }
        }

        if (response == null) {
            response = embeddedReasoningEngine.analyze(request.prompt(), workspaceContext, request.model());
        }

        // 4. Record audit entry for AI query
        try {
            auditService.record(new AuditEvent(
                    user.userId(),
                    workspaceId,
                    "AI_CHAT_QUERY",
                    "AI_WORKSPACE",
                    workspaceId.toString(),
                    UUID.randomUUID().toString(),
                    Map.of(
                            "model", response.model(),
                            "tokensUsed", (Object) response.tokensUsed(),
                            "promptLength", (Object) request.prompt().length()
                    )
            ));
        } catch (Exception ignored) {
            // Non-critical audit failure
        }

        return response;
    }

    private String buildWorkspaceContext(UUID workspaceId) {
        StringBuilder sb = new StringBuilder();

        // Connected repositories
        List<CodeRepository> repos = repositoryPersistence.findByWorkspaceId(workspaceId);
        sb.append("- Connected Repositories (").append(repos.size()).append("): ");
        if (repos.isEmpty()) {
            sb.append("None yet.\n");
        } else {
            sb.append(repos.stream().map(r -> r.getName() + " (" + r.getDefaultBranch() + ")").collect(Collectors.joining(", "))).append("\n");
        }

        // Recent VCS Events / Commits
        List<VcsEvent> vcsEvents = vcsEventRepository.findByWorkspaceIdOrderByOccurredAtDesc(workspaceId);
        sb.append("- Recent VCS Activity: ");
        if (vcsEvents.isEmpty()) {
            sb.append("No recent commits logged.\n");
        } else {
            sb.append(vcsEvents.stream().limit(3)
                    .map(e -> "[" + e.getEventType() + "] " + e.getMessage() + " (" + e.getActor() + ")")
                    .collect(Collectors.joining("; "))).append("\n");
        }

        // Recent Deployments
        List<Deployment> deployments = deploymentRepository.findByWorkspaceIdOrderByDeployedAtDesc(workspaceId);
        sb.append("- Recent Deployments: ");
        if (deployments.isEmpty()) {
            sb.append("No deployments recorded.\n");
        } else {
            sb.append(deployments.stream().limit(3)
                    .map(d -> d.getProjectName() + " (" + d.getEnvironment() + ": " + d.getStatus() + ")")
                    .collect(Collectors.joining("; "))).append("\n");
        }

        // Active Tasks
        List<AgentTask> tasks = agentTaskRepository.findByWorkspaceIdOrderByCreatedAtDesc(workspaceId);
        sb.append("- Agent Tasks: ");
        if (tasks.isEmpty()) {
            sb.append("No active background tasks.\n");
        } else {
            sb.append(tasks.stream().limit(3)
                    .map(t -> t.getTitle() + " [" + t.getStatus() + " " + t.getProgress() + "%]")
                    .collect(Collectors.joining("; "))).append("\n");
        }

        return sb.toString();
    }
}
