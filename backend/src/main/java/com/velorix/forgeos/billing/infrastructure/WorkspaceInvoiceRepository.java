package com.velorix.forgeos.billing.infrastructure;

import com.velorix.forgeos.billing.domain.WorkspaceInvoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface WorkspaceInvoiceRepository extends JpaRepository<WorkspaceInvoice, UUID> {
    List<WorkspaceInvoice> findByWorkspaceIdOrderByIssuedAtDesc(UUID workspaceId);
    Optional<WorkspaceInvoice> findByRazorpayPaymentId(String paymentId);
    Optional<WorkspaceInvoice> findByRazorpayOrderId(String orderId);
}
