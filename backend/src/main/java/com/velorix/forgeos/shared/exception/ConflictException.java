package com.velorix.forgeos.shared.exception;

import org.springframework.http.HttpStatus;

public class ConflictException extends ForgeOsException {
    public ConflictException(String message) {
        super("CONFLICT", message, HttpStatus.CONFLICT);
    }
}
