package com.velorix.forgeos.billing.application;

/**
 * Future entitlement and usage-limit boundary. Plan enforcement is not implemented yet.
 */
public interface EntitlementService {
    boolean isAllowed(String featureKey);
}
