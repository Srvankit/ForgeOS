package com.velorix.forgeos.workspace.domain;

public enum WorkspaceRole {
    VIEWER,
    MEMBER,
    ADMIN,
    OWNER;

    public boolean satisfies(WorkspaceRole minimum) {
        return this.ordinal() >= minimum.ordinal();
    }
}
