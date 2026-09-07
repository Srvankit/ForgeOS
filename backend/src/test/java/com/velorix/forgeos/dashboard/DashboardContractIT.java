package com.velorix.forgeos.dashboard;

import com.velorix.forgeos.identity.api.AuthResponse;
import com.velorix.forgeos.identity.api.RegisterRequest;
import com.velorix.forgeos.project.application.ProjectApplicationService;
import com.velorix.forgeos.repository.application.RepositoryApplicationService;
import com.velorix.forgeos.repository.domain.RepositoryProviderType;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.support.AbstractIntegrationTest;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class DashboardContractIT extends AbstractIntegrationTest {

    @Autowired
    private TestRestTemplate restTemplate;

    @Autowired
    private WorkspaceAccessService workspaceAccessService;

    @Autowired
    private ProjectApplicationService projectApplicationService;

    @Autowired
    private RepositoryApplicationService repositoryApplicationService;

    @Test
    void dashboardMatchesFrontendContractAndStaysTenantScoped() {
        AuthResponse alice = register(
                "alice-" + UUID.randomUUID() + "@example.com",
                "Alice"
        );

        AuthResponse bob = register(
                "bob-" + UUID.randomUUID() + "@example.com",
                "Bob"
        );

        AuthenticatedUser aliceUser = new AuthenticatedUser(
                alice.user().id(),
                alice.user().email()
        );

        UUID aliceWorkspace =
                workspaceAccessService.resolveDefaultWorkspaceId(aliceUser);

        projectApplicationService.create(
                aliceUser,
                aliceWorkspace,
                "Forge Web",
                "forge-web",
                "Customer-facing workspace"
        );

        ResponseEntity<Map> aliceDashboard = restTemplate.exchange(
                url("/api/v1/dashboard"),
                HttpMethod.GET,
                authorized(alice.accessToken()),
                Map.class
        );

        assertThat(aliceDashboard.getStatusCode())
                .isEqualTo(HttpStatus.OK);

        Map<?, ?> body = aliceDashboard.getBody();

        assertThat(body).isNotNull();

        List<String> bodyKeys = body.keySet()
                .stream()
                .map(String::valueOf)
                .toList();

        assertThat(bodyKeys).contains(
                "metrics",
                "recentActivity",
                "projects",
                "systemHealth",
                "aiSummary"
        );

        Map<?, ?> metrics = (Map<?, ?>) body.get("metrics");

        assertThat(metrics).isNotNull();

        List<String> metricKeys = metrics.keySet()
                .stream()
                .map(String::valueOf)
                .toList();

        assertThat(metricKeys).contains(
                "deploymentFrequency",
                "cycleTime",
                "openTasks",
                "aiUtilization"
        );

        Map<?, ?> frequency =
                (Map<?, ?>) metrics.get("deploymentFrequency");

        assertThat(frequency).isNotNull();

        List<String> frequencyKeys = frequency.keySet()
                .stream()
                .map(String::valueOf)
                .toList();

        assertThat(frequencyKeys).contains(
                "value",
                "unit",
                "changePercent",
                "trend"
        );

        assertThat(body.get("projects"))
                .isInstanceOf(List.class);

        List<?> projects = (List<?>) body.get("projects");

        assertThat(projects).isNotEmpty();

        Map<?, ?> project = (Map<?, ?>) projects.getFirst();

        assertThat(project.get("slug"))
                .isEqualTo("forge-web");

        List<String> projectKeys = project.keySet()
                .stream()
                .map(String::valueOf)
                .toList();

        assertThat(projectKeys).contains(
                "repositoryCount",
                "health",
                "progressPercent"
        );

        AuthenticatedUser bobUser = new AuthenticatedUser(
                bob.user().id(),
                bob.user().email()
        );

        UUID bobWorkspace =
                workspaceAccessService.resolveDefaultWorkspaceId(bobUser);

        ResponseEntity<Map> crossTenant = restTemplate.exchange(
                url("/api/v1/dashboard?workspaceId=" + aliceWorkspace),
                HttpMethod.GET,
                authorized(bob.accessToken()),
                Map.class
        );

        assertThat(crossTenant.getStatusCode())
                .isEqualTo(HttpStatus.FORBIDDEN);

        Map<?, ?> crossTenantBody = crossTenant.getBody();

        assertThat(crossTenantBody).isNotNull();

        assertThat(crossTenantBody.get("code"))
                .isEqualTo("ACCESS_DENIED");

        assertThat(String.valueOf(crossTenantBody.get("message")))
                .doesNotContain("Exception");

        ResponseEntity<Map> bobDashboard = restTemplate.exchange(
                url("/api/v1/dashboard?workspaceId=" + bobWorkspace),
                HttpMethod.GET,
                authorized(bob.accessToken()),
                Map.class
        );

        assertThat(bobDashboard.getStatusCode())
                .isEqualTo(HttpStatus.OK);

        Map<?, ?> bobBody = bobDashboard.getBody();

        assertThat(bobBody).isNotNull();

        assertThat(bobBody.get("projects"))
                .isInstanceOf(List.class);

        List<?> bobProjects =
                (List<?>) bobBody.get("projects");

        assertThat(bobProjects).isEmpty();
    }

    @Test
    void unauthenticatedDashboardIsRejected() {
        ResponseEntity<Map> response =
                restTemplate.getForEntity(
                        url("/api/v1/dashboard"),
                        Map.class
                );

        assertThat(response.getStatusCode())
                .isEqualTo(HttpStatus.UNAUTHORIZED);

        Map<?, ?> body = response.getBody();

        assertThat(body).isNotNull();

        assertThat(body.get("code"))
                .isEqualTo("UNAUTHENTICATED");
    }

    @Test
    void registerValidationUsesErrorContract() {
        ResponseEntity<Map> response =
                restTemplate.postForEntity(
                        url("/api/v1/auth/register"),
                        new RegisterRequest(
                                "not-an-email",
                                "short",
                                "A"
                        ),
                        Map.class
                );

        assertThat(response.getStatusCode())
                .isEqualTo(HttpStatus.BAD_REQUEST);

        Map<?, ?> body = response.getBody();

        assertThat(body).isNotNull();

        assertThat(body.get("code"))
                .isEqualTo("VALIDATION_ERROR");

        List<String> errorKeys = body.keySet()
                .stream()
                .map(String::valueOf)
                .toList();

        assertThat(errorKeys).contains(
                "status",
                "correlationId",
                "timestamp"
        );
    }

    @Test
    void repositoryCannotBeAddressedAcrossWorkspaces() {
        AuthResponse alice = register(
                "repo-alice-" + UUID.randomUUID() + "@example.com",
                "Alice"
        );

        AuthResponse bob = register(
                "repo-bob-" + UUID.randomUUID() + "@example.com",
                "Bob"
        );

        AuthenticatedUser aliceUser = new AuthenticatedUser(
                alice.user().id(),
                alice.user().email()
        );

        UUID aliceWorkspace =
                workspaceAccessService.resolveDefaultWorkspaceId(aliceUser);

        var project = projectApplicationService.create(
                aliceUser,
                aliceWorkspace,
                "Payments",
                "payments",
                "Payments"
        );

        var repository = repositoryApplicationService.register(
                aliceUser,
                aliceWorkspace,
                project.getId(),
                "forge-payments",
                "https://github.com/example/forge-payments",
                "main",
                RepositoryProviderType.GITHUB,
                "example/forge-payments"
        );

        AuthenticatedUser bobUser = new AuthenticatedUser(
                bob.user().id(),
                bob.user().email()
        );

        UUID bobWorkspace =
                workspaceAccessService.resolveDefaultWorkspaceId(bobUser);

        assertThatThrownBy(
                () -> repositoryApplicationService.requireInWorkspace(
                        repository.getId(),
                        bobWorkspace
                )
        ).isInstanceOf(
                com.velorix.forgeos.shared.exception.AccessDeniedException.class
        );
    }

    private AuthResponse register(String email, String name) {
        ResponseEntity<AuthResponse> response =
                restTemplate.postForEntity(
                        url("/api/v1/auth/register"),
                        new RegisterRequest(
                                email,
                                "local-dev-pass",
                                name
                        ),
                        AuthResponse.class
                );

        assertThat(response.getStatusCode())
                .isEqualTo(HttpStatus.CREATED);

        AuthResponse body = response.getBody();

        assertThat(body).isNotNull();

        return body;
    }

    private HttpEntity<Void> authorized(String token) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(token);
        return new HttpEntity<>(headers);
    }
}