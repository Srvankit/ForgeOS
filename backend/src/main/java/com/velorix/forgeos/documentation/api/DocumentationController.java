package com.velorix.forgeos.documentation.api;

import com.velorix.forgeos.shared.api.ApiVersions;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping(ApiVersions.V1 + "/documentation")
@Tag(name = "Documentation")
public class DocumentationController {

    private final WorkspaceAccessService workspaceAccessService;

    public DocumentationController(WorkspaceAccessService workspaceAccessService) {
        this.workspaceAccessService = workspaceAccessService;
    }

    public record DocArticle(
            String id,
            String title,
            String category,
            String snippet,
            String content,
            Instant updatedAt,
            String author
    ) {}

    @GetMapping
    @Operation(summary = "List documentation articles")
    public List<DocArticle> getDocumentation(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam UUID workspaceId
    ) {
        workspaceAccessService.requireMembership(user, workspaceId);
        return List.of(
                new DocArticle("doc-1", "Architecture Overview & Domain Model", "Architecture", "Comprehensive breakdown of micro-services and DDD boundaries.", "# System Architecture Overview\n\nForgeOS follows a Modular Monolith architecture pattern...", Instant.now(), "AI Synthesizer"),
                new DocArticle("doc-2", "API Security & OAuth 2.0 Flow", "Security", "JWT Token handling, refresh mechanics, and OAuth2 callback implementation.", "# API Security Documentation\n\nAuthentication uses RS256 JWT tokens...", Instant.now(), "Security Engine"),
                new DocArticle("doc-3", "Deployment Guide & Kubernetes Config", "DevOps", "Helm charts, environment variable configurations, and docker image tags.", "# Deployment Guide\n\nDeploying ForgeOS requires Docker 24+ and K8s 1.28+...", Instant.now(), "DevOps Agent")
        );
    }
}
