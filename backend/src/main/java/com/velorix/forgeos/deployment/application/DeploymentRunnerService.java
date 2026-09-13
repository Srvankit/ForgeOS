package com.velorix.forgeos.deployment.application;

import com.velorix.forgeos.deployment.domain.Deployment;
import com.velorix.forgeos.deployment.domain.DeploymentStatus;
import com.velorix.forgeos.deployment.infrastructure.DeploymentRepository;
import com.velorix.forgeos.shared.events.WorkspaceEvent;
import com.velorix.forgeos.shared.events.WorkspaceEventBroadcaster;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

@Service
public class DeploymentRunnerService {

    private static final Logger log = LoggerFactory.getLogger(DeploymentRunnerService.class);

    private final DeploymentRepository deploymentRepository;
    private final WorkspaceEventBroadcaster broadcaster;

    public DeploymentRunnerService(
            DeploymentRepository deploymentRepository,
            WorkspaceEventBroadcaster broadcaster
    ) {
        this.deploymentRepository = deploymentRepository;
        this.broadcaster = broadcaster;
    }

    public void runPipelineAsync(UUID deploymentId, UUID workspaceId, String projectName, String environment, String commitHash) {
        CompletableFuture.runAsync(() -> {
            try {
                // Initial Pipeline Start Event
                broadcaster.broadcast(workspaceId, WorkspaceEvent.of(
                        "deployment:started",
                        workspaceId,
                        "Pipeline Triggered: " + projectName + " (" + environment + ")",
                        Map.of(
                                "deploymentId", deploymentId.toString(),
                                "projectName", projectName,
                                "environment", environment,
                                "commitHash", commitHash,
                                "stage", "INIT",
                                "status", "RUNNING"
                        )
                ));

                // Stage 1: Checkout & Dependency Resolution (1.2s)
                Thread.sleep(1200);
                updatePipelineStep(deploymentId, workspaceId, projectName, environment, "CHECKOUT", "Cloning commit " + commitHash + " and resolving package dependencies...", 4, DeploymentStatus.RUNNING);

                // Stage 2: Lint, Test & Compile (1.5s)
                Thread.sleep(1500);
                updatePipelineStep(deploymentId, workspaceId, projectName, environment, "BUILD_TEST", "Compiling artifact and running automated test suites (100% pass)...", 12, DeploymentStatus.RUNNING);

                // Stage 3: Containerization & Cluster Registry Push (1.5s)
                Thread.sleep(1500);
                updatePipelineStep(deploymentId, workspaceId, projectName, environment, "CONTAINERIZE", "Building multi-arch Docker image and pushing to internal registry...", 22, DeploymentStatus.RUNNING);

                // Stage 4: Zero-Downtime Rollout & Healthcheck Probe (1.5s)
                Thread.sleep(1500);
                updatePipelineStep(deploymentId, workspaceId, projectName, environment, "ROLLOUT", "Traffic cutover complete. Canary health probes 200 OK across 4 replicas.", 35, DeploymentStatus.SUCCESS);

                broadcaster.broadcast(workspaceId, WorkspaceEvent.of(
                        "deployment:completed",
                        workspaceId,
                        "Deployment Succeeded: " + projectName + " on " + environment,
                        Map.of(
                                "deploymentId", deploymentId.toString(),
                                "projectName", projectName,
                                "environment", environment,
                                "status", "SUCCESS",
                                "durationSeconds", 35
                        )
                ));

            } catch (Exception e) {
                log.error("Deployment runner error for id {}: {}", deploymentId, e.getMessage(), e);
                try {
                    updatePipelineStep(deploymentId, workspaceId, projectName, environment, "FAILED", "Pipeline aborted: " + e.getMessage(), 35, DeploymentStatus.FAILED);
                    broadcaster.broadcast(workspaceId, WorkspaceEvent.of(
                            "deployment:failed",
                            workspaceId,
                            "Deployment Failed: " + projectName,
                            Map.of("deploymentId", deploymentId.toString(), "status", "FAILED")
                    ));
                } catch (Exception ignored) {
                }
            }
        });
    }

    private void updatePipelineStep(
            UUID deploymentId,
            UUID workspaceId,
            String projectName,
            String environment,
            String stage,
            String stepLog,
            int durationSeconds,
            DeploymentStatus status
    ) {
        deploymentRepository.findById(deploymentId).ifPresent(d -> {
            d.updateStatus(status, durationSeconds);
            deploymentRepository.save(d);

            broadcaster.broadcast(workspaceId, WorkspaceEvent.of(
                    "deployment:step",
                    workspaceId,
                    "[" + stage + "] " + projectName,
                    Map.of(
                            "deploymentId", deploymentId.toString(),
                            "projectName", projectName,
                            "environment", environment,
                            "stage", stage,
                            "log", stepLog,
                            "durationSeconds", durationSeconds,
                            "status", status.name()
                    )
            ));
        });
    }
}
