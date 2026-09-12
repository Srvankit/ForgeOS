package com.velorix.forgeos.shared.events;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Component
public class WorkspaceEventBroadcaster {

    private static final Logger log = LoggerFactory.getLogger(WorkspaceEventBroadcaster.class);
    private static final Long DEFAULT_TIMEOUT_MS = 30 * 60 * 1000L; // 30 minutes

    private final ConcurrentHashMap<UUID, CopyOnWriteArrayList<SseEmitter>> emittersByWorkspace = new ConcurrentHashMap<>();

    public SseEmitter register(UUID workspaceId) {
        SseEmitter emitter = new SseEmitter(DEFAULT_TIMEOUT_MS);
        CopyOnWriteArrayList<SseEmitter> list = emittersByWorkspace.computeIfAbsent(
                workspaceId,
                k -> new CopyOnWriteArrayList<>()
        );
        list.add(emitter);

        Runnable cleanup = () -> removeEmitter(workspaceId, emitter);
        emitter.onCompletion(cleanup);
        emitter.onTimeout(cleanup);
        emitter.onError(e -> cleanup.run());

        try {
            emitter.send(SseEmitter.event()
                    .name("connected")
                    .data(Map.of(
                            "status", "CONNECTED",
                            "workspaceId", workspaceId.toString(),
                            "timestamp", System.currentTimeMillis()
                    )));
        } catch (IOException e) {
            cleanup.run();
        }

        return emitter;
    }

    public void broadcast(UUID workspaceId, WorkspaceEvent event) {
        List<SseEmitter> list = emittersByWorkspace.get(workspaceId);
        if (list == null || list.isEmpty()) {
            return;
        }

        for (SseEmitter emitter : list) {
            try {
                emitter.send(SseEmitter.event()
                        .name(event.type())
                        .id(event.id())
                        .data(event));
            } catch (Exception e) {
                removeEmitter(workspaceId, emitter);
            }
        }
    }

    @Scheduled(fixedRate = 25000)
    public void sendHeartbeats() {
        emittersByWorkspace.forEach((workspaceId, list) -> {
            for (SseEmitter emitter : list) {
                try {
                    emitter.send(SseEmitter.event().comment("ping"));
                } catch (Exception e) {
                    removeEmitter(workspaceId, emitter);
                }
            }
        });
    }

    private void removeEmitter(UUID workspaceId, SseEmitter emitter) {
        CopyOnWriteArrayList<SseEmitter> list = emittersByWorkspace.get(workspaceId);
        if (list != null) {
            list.remove(emitter);
            if (list.isEmpty()) {
                emittersByWorkspace.remove(workspaceId);
            }
        }
    }

    public int getActiveConnectionCount(UUID workspaceId) {
        List<SseEmitter> list = emittersByWorkspace.get(workspaceId);
        return list != null ? list.size() : 0;
    }
}
