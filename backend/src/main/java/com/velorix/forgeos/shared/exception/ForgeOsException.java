package com.velorix.forgeos.shared.exception;

import org.springframework.http.HttpStatus;

public class ForgeOsException extends RuntimeException {

    private final String code;
    private final HttpStatus status;

    public ForgeOsException(String code, String message, HttpStatus status) {
        super(message);
        this.code = code;
        this.status = status;
    }

    public String getCode() {
        return code;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
