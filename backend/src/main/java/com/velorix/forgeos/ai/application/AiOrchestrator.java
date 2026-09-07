package com.velorix.forgeos.ai.application;

import com.velorix.forgeos.shared.exception.DomainRuleException;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import org.springframework.stereotype.Service;

import java.util.UUID;

/**
 * Future AI request lifecycle boundary:
 * authentication → authorization → entitlement → context → prompt → provider → persistence → usage.
 */
@Service
public class AiOrchestrator {

    private final WorkspaceAccessService workspaceAccessService;

    public AiOrchestrator(WorkspaceAccessService workspaceAccessService) {
        this.workspaceAccessService = workspaceAccessService;
    }

    public AiCompletionResult complete(AuthenticatedUser user, UUID workspaceId, AiCompletionRequest request) {
        workspaceAccessService.requireMembership(user, workspaceId);
        throw new DomainRuleException("AI provider execution is not enabled in this phase.");
    }
}
