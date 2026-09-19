package com.velorix.forgeos.project.domain;

import com.velorix.forgeos.shared.audit.AbstractAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;

import java.util.UUID;
import java.util.List;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

@Entity
@Table(name = "projects")
public class Project extends AbstractAuditableEntity {

    @Column(nullable = false)
    private UUID workspaceId;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String slug;

    @Column(nullable = false)
    private String description;

    @Column(name = "imported_files", nullable = false, columnDefinition = "TEXT")
    private String importedFiles = "[]";

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ProjectStatus status;

    public static Project create(UUID workspaceId, String name, String slug, String description, List<String> importedFiles) {
        Project project = new Project();
        project.workspaceId = workspaceId;
        project.name = name;
        project.slug = slug;
        project.description = description == null ? "" : description;
        project.importedFiles = serializeImportedFiles(importedFiles);
        project.status = ProjectStatus.ACTIVE;
        return project;
    }

    public static Project create(UUID workspaceId, String name, String slug, String description) {
        return create(workspaceId, name, slug, description, List.of());
    }

    private static String serializeImportedFiles(List<String> files) {
        try {
            return new ObjectMapper().writeValueAsString(files == null ? List.of() : files);
        } catch (JsonProcessingException exception) {
            throw new IllegalArgumentException("Imported file manifest is invalid", exception);
        }
    }

    public List<String> getImportedFiles() {
        try {
            return new ObjectMapper().readValue(importedFiles == null ? "[]" : importedFiles, List.class);
        } catch (JsonProcessingException exception) {
            return List.of();
        }
    }

    public UUID getWorkspaceId() {
        return workspaceId;
    }

    public String getName() {
        return name;
    }

    public String getSlug() {
        return slug;
    }

    public String getDescription() {
        return description;
    }

    public ProjectStatus getStatus() {
        return status;
    }
}
