package com.velorix.forgeos.shared.events;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;

@Component
public class DomainEventPublisher {

    private final ApplicationEventPublisher publisher;
    private final OutboxEventWriter outboxEventWriter;

    public DomainEventPublisher(ApplicationEventPublisher publisher, OutboxEventWriter outboxEventWriter) {
        this.publisher = publisher;
        this.outboxEventWriter = outboxEventWriter;
    }

    public void publish(DomainEvent event) {
        publisher.publishEvent(event);
        outboxEventWriter.append(event);
    }
}
