package com.velorix.forgeos.workspace.domain;

import com.velorix.forgeos.shared.audit.AbstractAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.util.UUID;

@Entity
@Table(name = "workspaces")
public class Workspace extends AbstractAuditableEntity {

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String slug;

    @Column(nullable = false)
    private UUID ownerId;

    public static Workspace create(String name, String slug, UUID ownerId) {
        Workspace workspace = new Workspace();
        workspace.name = name;
        workspace.slug = slug;
        workspace.ownerId = ownerId;
        return workspace;
    }

    public String getName() {
        return name;
    }

    public String getSlug() {
        return slug;
    }

    public UUID getOwnerId() {
        return ownerId;
    }
}
