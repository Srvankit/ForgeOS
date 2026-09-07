package com.velorix.forgeos.shared.exception;

import org.springframework.http.HttpStatus;

public class DomainRuleException extends ForgeOsException {
    public DomainRuleException(String message) {
        super("DOMAIN_RULE_VIOLATION", message, HttpStatus.UNPROCESSABLE_ENTITY);
    }
}
