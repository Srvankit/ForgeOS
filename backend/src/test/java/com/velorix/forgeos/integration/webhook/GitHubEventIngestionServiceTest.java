package com.velorix.forgeos.integration.webhook;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.velorix.forgeos.analytics.domain.VcsEvent;
import com.velorix.forgeos.analytics.infrastructure.VcsEventRepository;
import com.velorix.forgeos.deployment.application.DeploymentApplicationService;
import com.velorix.forgeos.deployment.domain.DeploymentStatus;
import com.velorix.forgeos.repository.domain.CodeRepository;
import com.velorix.forgeos.repository.domain.RepositoryProviderType;
import com.velorix.forgeos.repository.infrastructure.CodeRepositoryPersistence;
import com.velorix.forgeos.shared.audit.AuditService;
import com.velorix.forgeos.shared.events.WorkspaceEvent;
import com.velorix.forgeos.shared.events.WorkspaceEventBroadcaster;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class GitHubEventIngestionServiceTest {

    @Mock
    private CodeRepositoryPersistence repositoryPersistence;

    @Mock
    private VcsEventRepository vcsEventRepository;

    @Mock
    private DeploymentApplicationService deploymentApplicationService;

    @Mock
    private AuditService auditService;

    @Mock
    private WorkspaceEventBroadcaster broadcaster;

    private GitHubEventIngestionService service;

    @BeforeEach
    void setUp() {
        service = new GitHubEventIngestionService(
                new ObjectMapper(),
                repositoryPersistence,
                vcsEventRepository,
                deploymentApplicationService,
                auditService,
                broadcaster
        );
    }

    @Test
    void processesPushEventAndBroadcasts() {
        UUID workspaceId = UUID.randomUUID();
        UUID projectId = UUID.randomUUID();

        CodeRepository repo = CodeRepository.connect(
                projectId,
                workspaceId,
                "forgeos-web",
                "https://github.com/velorix/forgeos-web",
                "main",
                RepositoryProviderType.GITHUB,
                "velorix/forgeos-web"
        );

        when(repositoryPersistence.findFirstByProviderIdentifierIgnoreCase("velorix/forgeos-web"))
                .thenReturn(Optional.of(repo));

        String pushJson = """
                {
                  "ref": "refs/heads/main",
                  "repository": {
                    "name": "forgeos-web",
                    "full_name": "velorix/forgeos-web"
                  },
                  "pusher": {
                    "name": "developer"
                  },
                  "commits": [
                    {
                      "id": "c1a2b3d",
                      "message": "feat: live realtime streams",
                      "author": { "name": "developer" },
                      "timestamp": "2026-09-12T12:00:00Z"
                    }
                  ]
                }
                """;

        service.process("del-101", "push", pushJson);

        verify(vcsEventRepository).save(any(VcsEvent.class));
        verify(broadcaster).broadcast(eq(workspaceId), any(WorkspaceEvent.class));
    }

    @Test
    void processesWorkflowRunEventAndRecordsDeployment() {
        UUID workspaceId = UUID.randomUUID();
        UUID projectId = UUID.randomUUID();

        CodeRepository repo = CodeRepository.connect(
                projectId,
                workspaceId,
                "forgeos-api",
                "https://github.com/velorix/forgeos-api",
                "main",
                RepositoryProviderType.GITHUB,
                "velorix/forgeos-api"
        );

        when(repositoryPersistence.findFirstByProviderIdentifierIgnoreCase("velorix/forgeos-api"))
                .thenReturn(Optional.of(repo));

        String workflowJson = """
                {
                  "repository": {
                    "name": "forgeos-api",
                    "full_name": "velorix/forgeos-api"
                  },
                  "workflow_run": {
                    "name": "Production Deployment",
                    "conclusion": "success",
                    "head_sha": "f9e8d7c",
                    "run_started_at": "2026-09-12T12:00:00Z",
                    "updated_at": "2026-09-12T12:02:15Z"
                  }
                }
                """;

        service.process("del-102", "workflow_run", workflowJson);

        verify(deploymentApplicationService).recordDeployment(
                eq(workspaceId),
                eq(projectId),
                eq("forgeos-api"),
                eq("Production"),
                eq("f9e8d7c"),
                eq(DeploymentStatus.SUCCESS),
                eq(135),
                any()
        );
        verify(broadcaster).broadcast(eq(workspaceId), any(WorkspaceEvent.class));
    }
}
