package com.velorix.forgeos.ai.application;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.velorix.forgeos.ai.domain.AiConversation;
import com.velorix.forgeos.ai.infrastructure.AgentTaskRepository;
import com.velorix.forgeos.ai.infrastructure.AiConversationRepository;
import com.velorix.forgeos.ai.infrastructure.AiMessageRepository;
import com.velorix.forgeos.analytics.domain.VcsEvent;
import com.velorix.forgeos.analytics.infrastructure.VcsEventRepository;
import com.velorix.forgeos.deployment.domain.Deployment;
import com.velorix.forgeos.deployment.domain.DeploymentStatus;
import com.velorix.forgeos.deployment.infrastructure.DeploymentRepository;
import com.velorix.forgeos.repository.domain.CodeRepository;
import com.velorix.forgeos.repository.domain.RepositoryProviderType;
import com.velorix.forgeos.repository.infrastructure.CodeRepositoryPersistence;
import com.velorix.forgeos.shared.audit.AuditService;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AiOrchestratorTest {

    @Mock
    private WorkspaceAccessService workspaceAccessService;
    @Mock
    private CodeRepositoryPersistence repositoryPersistence;
    @Mock
    private VcsEventRepository vcsEventRepository;
    @Mock
    private DeploymentRepository deploymentRepository;
    @Mock
    private AgentTaskRepository agentTaskRepository;
    @Mock
    private AiConversationRepository conversationRepository;
    @Mock
    private AiMessageRepository messageRepository;
    @Mock
    private AuditService auditService;
    @Mock
    private GeminiAiProvider geminiAiProvider;

    private ObjectMapper objectMapper;
    private EmbeddedDomainReasoningEngine embeddedReasoningEngine;
    private AiOrchestrator aiOrchestrator;

    private AuthenticatedUser user;
    private UUID workspaceId;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        embeddedReasoningEngine = new EmbeddedDomainReasoningEngine();
        aiOrchestrator = new AiOrchestrator(
                workspaceAccessService,
                repositoryPersistence,
                vcsEventRepository,
                deploymentRepository,
                agentTaskRepository,
                conversationRepository,
                messageRepository,
                auditService,
                geminiAiProvider,
                embeddedReasoningEngine,
                objectMapper
        );

        user = new AuthenticatedUser(UUID.randomUUID(), "test@velorix.com");
        workspaceId = UUID.randomUUID();
    }

    @Test
    void completesWithEmbeddedReasoningWhenGeminiUnconfigured() {
        when(geminiAiProvider.isConfigured()).thenReturn(false);

        CodeRepository repo = CodeRepository.connect(
                UUID.randomUUID(),
                workspaceId,
                "forgeos-backend",
                "https://github.com/velorix/forgeos-backend",
                "main",
                RepositoryProviderType.GITHUB,
                "velorix/forgeos-backend"
        );
        when(repositoryPersistence.findByWorkspaceId(workspaceId)).thenReturn(List.of(repo));

        Deployment dep = Deployment.create(
                workspaceId,
                UUID.randomUUID(),
                "forgeos-backend",
                "Production",
                "a1b2c3d",
                DeploymentStatus.SUCCESS,
                45,
                Instant.now()
        );
        when(deploymentRepository.findByWorkspaceIdOrderByDeployedAtDesc(workspaceId)).thenReturn(List.of(dep));

        AiConversation mockConv = AiConversation.create(workspaceId, "Checkout", "Forge Reasoning R1");
        mockConv.setId(UUID.randomUUID());
        when(conversationRepository.save(any())).thenReturn(mockConv);

        AiChatRequest request = new AiChatRequest(
                "How can we improve checkout error handling?",
                "Forge Reasoning R1",
                null,
                List.of()
        );

        AiChatResponse response = aiOrchestrator.chat(user, workspaceId, request);

        assertThat(response).isNotNull();
        assertThat(response.text()).contains("Checkout & Payment Resilience");
        assertThat(response.recommendations()).isNotEmpty();
        assertThat(response.tokensUsed()).isGreaterThan(0);

        verify(workspaceAccessService).requireMembership(user, workspaceId);
        verify(auditService).record(any());
        verify(conversationRepository).save(any());
        verify(messageRepository, org.mockito.Mockito.atLeastOnce()).save(any());
    }

    @Test
    void completesWithGeminiWhenConfigured() {
        AiConversation mockConv = AiConversation.create(workspaceId, "Explain", "gemini-1.5-flash");
        mockConv.setId(UUID.randomUUID());
        when(conversationRepository.save(any())).thenReturn(mockConv);

        when(geminiAiProvider.isConfigured()).thenReturn(true);
        when(geminiAiProvider.complete(any(), any(), any(), any())).thenReturn(
                Optional.of(new AiChatResponse(
                        "Gemini analysis completed successfully.",
                        List.of("Apply retry loop"),
                        150,
                        "Gemini 1.5 Flash",
                        Instant.now()
                ))
        );

        AiChatRequest request = new AiChatRequest("Explain rate limiting", "gemini-1.5-flash", null, List.of());
        AiChatResponse response = aiOrchestrator.chat(user, workspaceId, request);

        assertThat(response.text()).isEqualTo("Gemini analysis completed successfully.");
        assertThat(response.model()).isEqualTo("Gemini 1.5 Flash");
    }

    @Test
    void listsAndRetrievesConversations() {
        AiConversation mockConv = AiConversation.create(workspaceId, "Test Conv", "gemini-1.5-flash");
        mockConv.setId(UUID.randomUUID());
        when(conversationRepository.findByWorkspaceIdOrderByUpdatedAtDesc(workspaceId)).thenReturn(List.of(mockConv));
        when(messageRepository.findByConversationIdOrderByCreatedAtAsc(mockConv.getId())).thenReturn(List.of());

        List<AiOrchestrator.ConversationSummaryDto> list = aiOrchestrator.listConversations(user, workspaceId);
        assertThat(list).hasSize(1);
        assertThat(list.get(0).title()).isEqualTo("Test Conv");
    }
}
