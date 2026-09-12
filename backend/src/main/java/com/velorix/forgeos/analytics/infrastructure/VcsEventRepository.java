package com.velorix.forgeos.analytics.infrastructure;

import com.velorix.forgeos.analytics.domain.VcsEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Repository
public interface VcsEventRepository extends JpaRepository<VcsEvent, UUID> {

    List<VcsEvent> findByWorkspaceIdOrderByOccurredAtDesc(UUID workspaceId);

    List<VcsEvent> findByWorkspaceIdAndOccurredAtAfterOrderByOccurredAtAsc(UUID workspaceId, Instant after);

    long countByWorkspaceId(UUID workspaceId);

    long countByWorkspaceIdAndOccurredAtAfter(UUID workspaceId, Instant after);
}
