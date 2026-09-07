package com.velorix.forgeos.shared.exception;

import org.springframework.http.HttpStatus;

public class ServiceUnavailableException extends ForgeOsException {
    public ServiceUnavailableException(String message) {
        super("SERVICE_UNAVAILABLE", message, HttpStatus.SERVICE_UNAVAILABLE);
    }
}
