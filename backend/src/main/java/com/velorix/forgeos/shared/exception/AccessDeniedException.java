package com.velorix.forgeos.shared.exception;

import org.springframework.http.HttpStatus;

public class AccessDeniedException extends ForgeOsException {
    public AccessDeniedException(String message) {
        super("ACCESS_DENIED", message, HttpStatus.FORBIDDEN);
    }
}
