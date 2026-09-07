package com.velorix.forgeos.shared.jobs;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

@Component
public class BackgroundJobDispatcher {

    @Async("forgeOsTaskExecutor")
    public void dispatch(Runnable work) {
        work.run();
    }
}
