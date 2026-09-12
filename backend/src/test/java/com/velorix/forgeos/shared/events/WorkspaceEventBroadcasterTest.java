package com.velorix.forgeos.shared.events;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class WorkspaceEventBroadcasterTest {

    private WorkspaceEventBroadcaster broadcaster;

    @BeforeEach
    void setUp() {
        broadcaster = new WorkspaceEventBroadcaster();
    }

    @Test
    void registersEmitterAndTracksConnectionCount() {
        UUID workspaceId = UUID.randomUUID();

        SseEmitter emitter = broadcaster.register(workspaceId);
        assertThat(emitter).isNotNull();
        assertThat(broadcaster.getActiveConnectionCount(workspaceId)).isEqualTo(1);
    }

    @Test
    void broadcastsEventWithoutErrors() {
        UUID workspaceId = UUID.randomUUID();

        broadcaster.register(workspaceId);
        WorkspaceEvent event = WorkspaceEvent.of(
                "VCS_PUSH",
                workspaceId,
                "New commits pushed to forgeos-web",
                Map.of("commitsCount", 2)
        );

        // Broadcast should execute cleanly across active emitters
        broadcaster.broadcast(workspaceId, event);
        assertThat(broadcaster.getActiveConnectionCount(workspaceId)).isEqualTo(1);
    }
}
