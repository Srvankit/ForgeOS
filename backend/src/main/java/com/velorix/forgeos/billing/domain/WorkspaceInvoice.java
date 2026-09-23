package com.velorix.forgeos.billing.domain;

import com.velorix.forgeos.shared.audit.AbstractAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "workspace_invoices")
public class WorkspaceInvoice extends AbstractAuditableEntity {

    @Column(nullable = false)
    private UUID workspaceId;

    @Column(nullable = false)
    private String invoiceNumber;

    @Column(nullable = false)
    private String amount;

    @Column(nullable = false)
    private long amountCents;

    @Column(nullable = false)
    private String currency;

    @Column(nullable = false)
    private String status;

    private String razorpayOrderId;

    private String razorpayPaymentId;

    private String razorpaySignature;

    @Column(nullable = false)
    private String tier;

    @Column(nullable = false)
    private String billingCycle;

    private String pdfUrl;

    @Column(nullable = false)
    private Instant issuedAt;

    public static WorkspaceInvoice create(
            UUID workspaceId,
            String invoiceNumber,
            String amount,
            long amountCents,
            String currency,
            String status,
            String razorpayOrderId,
            String razorpayPaymentId,
            String razorpaySignature,
            String tier,
            String billingCycle,
            String pdfUrl
    ) {
        WorkspaceInvoice inv = new WorkspaceInvoice();
        inv.workspaceId = workspaceId;
        inv.invoiceNumber = invoiceNumber;
        inv.amount = amount;
        inv.amountCents = amountCents;
        inv.currency = currency;
        inv.status = status;
        inv.razorpayOrderId = razorpayOrderId;
        inv.razorpayPaymentId = razorpayPaymentId;
        inv.razorpaySignature = razorpaySignature;
        inv.tier = tier;
        inv.billingCycle = billingCycle != null ? billingCycle : "monthly";
        inv.pdfUrl = pdfUrl;
        inv.issuedAt = Instant.now();
        return inv;
    }

    public UUID getWorkspaceId() {
        return workspaceId;
    }

    public String getInvoiceNumber() {
        return invoiceNumber;
    }

    public String getAmount() {
        return amount;
    }

    public long getAmountCents() {
        return amountCents;
    }

    public String getCurrency() {
        return currency;
    }

    public String getStatus() {
        return status;
    }

    public String getRazorpayOrderId() {
        return razorpayOrderId;
    }

    public String getRazorpayPaymentId() {
        return razorpayPaymentId;
    }

    public String getRazorpaySignature() {
        return razorpaySignature;
    }

    public String getTier() {
        return tier;
    }

    public String getBillingCycle() {
        return billingCycle;
    }

    public String getPdfUrl() {
        return pdfUrl;
    }

    public Instant getIssuedAt() {
        return issuedAt;
    }
}
