package com.velorix.forgeos.ai.application;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.velorix.forgeos.ai.domain.AgentTask;
import com.velorix.forgeos.ai.domain.AiConversation;
import com.velorix.forgeos.ai.domain.AiMessage;
import com.velorix.forgeos.ai.infrastructure.AgentTaskRepository;
import com.velorix.forgeos.ai.infrastructure.AiConversationRepository;
import com.velorix.forgeos.ai.infrastructure.AiMessageRepository;
import com.velorix.forgeos.analytics.domain.VcsEvent;
import com.velorix.forgeos.analytics.infrastructure.VcsEventRepository;
import com.velorix.forgeos.deployment.domain.Deployment;
import com.velorix.forgeos.deployment.infrastructure.DeploymentRepository;
import com.velorix.forgeos.repository.domain.CodeRepository;
import com.velorix.forgeos.repository.infrastructure.CodeRepositoryPersistence;
import com.velorix.forgeos.shared.audit.AuditEvent;
import com.velorix.forgeos.shared.audit.AuditService;
import com.velorix.forgeos.shared.exception.DomainRuleException;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Enterprise AI Orchestrator providing workspace context enrichment (RAG),
 * conversation persistence, resilient dual-mode provider routing, and audit tracking.
 */
@Service
public class AiOrchestrator {

    private final WorkspaceAccessService workspaceAccessService;
    private final CodeRepositoryPersistence repositoryPersistence;
    private final VcsEventRepository vcsEventRepository;
    private final DeploymentRepository deploymentRepository;
    private final AgentTaskRepository agentTaskRepository;
    private final AiConversationRepository conversationRepository;
    private final AiMessageRepository messageRepository;
    private final AuditService auditService;
    private final GeminiAiProvider geminiAiProvider;
    private final EmbeddedDomainReasoningEngine embeddedReasoningEngine;
    private final ObjectMapper objectMapper;

    public AiOrchestrator(
            WorkspaceAccessService workspaceAccessService,
            CodeRepositoryPersistence repositoryPersistence,
            VcsEventRepository vcsEventRepository,
            DeploymentRepository deploymentRepository,
            AgentTaskRepository agentTaskRepository,
            AiConversationRepository conversationRepository,
            AiMessageRepository messageRepository,
            AuditService auditService,
            GeminiAiProvider geminiAiProvider,
            EmbeddedDomainReasoningEngine embeddedReasoningEngine,
            ObjectMapper objectMapper
    ) {
        this.workspaceAccessService = workspaceAccessService;
        this.repositoryPersistence = repositoryPersistence;
        this.vcsEventRepository = vcsEventRepository;
        this.deploymentRepository = deploymentRepository;
        this.agentTaskRepository = agentTaskRepository;
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.auditService = auditService;
        this.geminiAiProvider = geminiAiProvider;
        this.embeddedReasoningEngine = embeddedReasoningEngine;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<ConversationSummaryDto> listConversations(AuthenticatedUser user, UUID workspaceId) {
        workspaceAccessService.requireMembership(user, workspaceId);
        List<AiConversation> convs = conversationRepository.findByWorkspaceIdOrderByUpdatedAtDesc(workspaceId);
        return convs.stream().map(c -> {
            List<AiMessage> msgs = messageRepository.findByConversationIdOrderByCreatedAtAsc(c.getId());
            return new ConversationSummaryDto(
                    c.getId(),
                    c.getTitle(),
                    c.getModel(),
                    c.getCreatedAt(),
                    c.getUpdatedAt(),
                    msgs.size()
            );
        }).toList();
    }

    @Transactional(readOnly = true)
    public ConversationDetailDto getConversation(AuthenticatedUser user, UUID workspaceId, UUID conversationId) {
        workspaceAccessService.requireMembership(user, workspaceId);
        AiConversation conv = conversationRepository.findByIdAndWorkspaceId(conversationId, workspaceId)
                .orElseThrow(() -> new DomainRuleException("Conversation not found."));

        List<AiMessage> msgs = messageRepository.findByConversationIdOrderByCreatedAtAsc(conv.getId());
        List<MessageDto> msgDtos = msgs.stream().map(this::toMessageDto).toList();

        return new ConversationDetailDto(
                conv.getId(),
                conv.getTitle(),
                conv.getModel(),
                conv.getCreatedAt(),
                conv.getUpdatedAt(),
                msgDtos
        );
    }

    @Transactional
    public ConversationSummaryDto createConversation(AuthenticatedUser user, UUID workspaceId, String title, String model) {
        workspaceAccessService.requireMembership(user, workspaceId);
        AiConversation conversation = AiConversation.create(workspaceId, title, model);
        conversation = conversationRepository.save(conversation);
        return new ConversationSummaryDto(
                conversation.getId(),
                conversation.getTitle(),
                conversation.getModel(),
                conversation.getCreatedAt(),
                conversation.getUpdatedAt(),
                0
        );
    }

    @Transactional
    public void deleteConversation(AuthenticatedUser user, UUID workspaceId, UUID conversationId) {
        workspaceAccessService.requireMembership(user, workspaceId);
        AiConversation conv = conversationRepository.findByIdAndWorkspaceId(conversationId, workspaceId)
                .orElseThrow(() -> new DomainRuleException("Conversation not found."));
        messageRepository.deleteByConversationId(conv.getId());
        conversationRepository.delete(conv);
    }

    @Transactional
    public AiChatResponse chat(AuthenticatedUser user, UUID workspaceId, AiChatRequest request) {
        workspaceAccessService.requireMembership(user, workspaceId);

        // 1. Resolve or create active conversation
        AiConversation conversation = resolveConversation(workspaceId, request);
        UUID conversationId = conversation.getId();

        // 2. Persist user message
        AiMessage userMsg = AiMessage.create(
                conversationId,
                "user",
                request.prompt(),
                request.model(),
                0,
                null
        );
        messageRepository.save(userMsg);

        // 3. Build live workspace context (RAG)
        String workspaceContext = buildWorkspaceContext(workspaceId);

        // 4. Prepare system prompt instruction
        String systemInstruction = "You are ForgeOS Intelligence Copilot, an elite DevOps, Cloud Architecture, and Software Engineering assistant.\n"
                + "Provide concise, technically rigorous analysis and actionable recommendations.\n"
                + "When sharing code or commands, format them with markdown code blocks specifying the language.\n\n"
                + "Live Active Workspace Telemetry & State:\n"
                + workspaceContext;

        // 5. Gather conversation history if not supplied in request
        List<AiChatRequest.ChatMessageItem> history = request.history();
        if (history == null || history.isEmpty()) {
            List<AiMessage> priorMsgs = messageRepository.findByConversationIdOrderByCreatedAtAsc(conversationId);
            history = priorMsgs.stream()
                    .filter(m -> !m.getId().equals(userMsg.getId()))
                    .map(m -> new AiChatRequest.ChatMessageItem(m.getSender(), m.getContent()))
                    .toList();
        }

        // 6. Attempt Gemini API completion, or fall back to Embedded Reasoning Engine
        AiChatResponse response = null;
        if (geminiAiProvider.isConfigured()) {
            Optional<AiChatResponse> geminiResult = geminiAiProvider.complete(
                    request.prompt(),
                    systemInstruction,
                    history,
                    request.model()
            );
            if (geminiResult.isPresent()) {
                response = geminiResult.get();
            }
        }

        if (response == null) {
            response = embeddedReasoningEngine.analyze(request.prompt(), workspaceContext, request.model());
        }

        // 7. Persist assistant response
        String recsJson = null;
        if (response.recommendations() != null && !response.recommendations().isEmpty()) {
            try {
                recsJson = objectMapper.writeValueAsString(response.recommendations());
            } catch (Exception ignored) {}
        }

        AiMessage assistantMsg = AiMessage.create(
                conversationId,
                "assistant",
                response.text(),
                response.model(),
                response.tokensUsed(),
                recsJson
        );
        messageRepository.save(assistantMsg);

        // Update conversation title if default
        if ("New Conversation".equalsIgnoreCase(conversation.getTitle()) || "New Investigation".equalsIgnoreCase(conversation.getTitle())) {
            String autoTitle = generateTitle(request.prompt());
            conversation.setTitle(autoTitle);
            conversationRepository.save(conversation);
        }

        // 8. Record audit entry for AI query
        try {
            auditService.record(new AuditEvent(
                    user.userId(),
                    workspaceId,
                    "AI_CHAT_QUERY",
                    "AI_WORKSPACE",
                    workspaceId.toString(),
                    conversationId.toString(),
                    Map.of(
                            "model", response.model(),
                            "tokensUsed", (Object) response.tokensUsed(),
                            "promptLength", (Object) request.prompt().length()
                    )
            ));
        } catch (Exception ignored) {
            // Non-critical audit failure
        }

        return new AiChatResponse(
                response.text(),
                response.recommendations(),
                response.tokensUsed(),
                response.model(),
                response.timestamp(),
                conversationId
        );
    }

    private AiConversation resolveConversation(UUID workspaceId, AiChatRequest request) {
        if (request.conversationId() != null) {
            Optional<AiConversation> existing = conversationRepository.findByIdAndWorkspaceId(request.conversationId(), workspaceId);
            if (existing.isPresent()) {
                return existing.get();
            }
        }

        String title = generateTitle(request.prompt());
        AiConversation newConv = AiConversation.create(workspaceId, title, request.model());
        return conversationRepository.save(newConv);
    }

    private String generateTitle(String prompt) {
        if (prompt == null || prompt.isBlank()) {
            return "New Conversation";
        }
        String cleaned = prompt.replaceAll("[\\r\\n]+", " ").trim();
        if (cleaned.length() > 40) {
            return cleaned.substring(0, 37) + "...";
        }
        return cleaned;
    }

    private MessageDto toMessageDto(AiMessage msg) {
        List<String> recs = new ArrayList<>();
        if (msg.getRecommendations() != null && !msg.getRecommendations().isBlank()) {
            try {
                recs = objectMapper.readValue(msg.getRecommendations(), new TypeReference<List<String>>() {});
            } catch (Exception ignored) {}
        }
        return new MessageDto(
                msg.getId(),
                msg.getConversationId(),
                msg.getSender(),
                msg.getContent(),
                msg.getModel(),
                msg.getTokensUsed(),
                recs,
                msg.getCreatedAt()
        );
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

    public record ConversationSummaryDto(
            UUID id,
            String title,
            String model,
            Instant createdAt,
            Instant updatedAt,
            int messageCount
    ) {}

    public record ConversationDetailDto(
            UUID id,
            String title,
            String model,
            Instant createdAt,
            Instant updatedAt,
            List<MessageDto> messages
    ) {}

    public record MessageDto(
            UUID id,
            UUID conversationId,
            String sender,
            String content,
            String model,
            int tokensUsed,
            List<String> recommendations,
            Instant createdAt
    ) {}
}

