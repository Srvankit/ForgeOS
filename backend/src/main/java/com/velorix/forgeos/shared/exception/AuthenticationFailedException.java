package com.velorix.forgeos.shared.exception;

import org.springframework.http.HttpStatus;

public class AuthenticationFailedException extends ForgeOsException {
    public AuthenticationFailedException(String message) {
        super("UNAUTHENTICATED", message, HttpStatus.UNAUTHORIZED);
    }
}
