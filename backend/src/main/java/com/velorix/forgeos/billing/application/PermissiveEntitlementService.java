package com.velorix.forgeos.billing.application;

import org.springframework.stereotype.Service;

@Service
public class PermissiveEntitlementService implements EntitlementService {
    @Override
    public boolean isAllowed(String featureKey) {
        return true;
    }
}
