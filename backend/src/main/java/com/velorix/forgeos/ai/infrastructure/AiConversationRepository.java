package com.velorix.forgeos.ai.infrastructure;

import com.velorix.forgeos.ai.domain.AiConversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AiConversationRepository extends JpaRepository<AiConversation, UUID> {
    List<AiConversation> findByWorkspaceIdOrderByUpdatedAtDesc(UUID workspaceId);
    Optional<AiConversation> findByIdAndWorkspaceId(UUID id, UUID workspaceId);
}
