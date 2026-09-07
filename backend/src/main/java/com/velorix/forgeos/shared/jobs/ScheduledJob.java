package com.velorix.forgeos.shared.jobs;

/**
 * Extension point for future scheduled work (repository sync, AI jobs, analytics).
 * Implementations must remain non-blocking relative to HTTP request threads.
 */
public interface ScheduledJob {
    String name();

    void run();
}
