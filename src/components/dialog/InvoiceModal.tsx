"use client";

import React, { useRef } from "react";
import { InvoiceItem } from "@/lib/api/account";
import { Printer, X, CheckCircle2, Building2, FileText } from "lucide-react";

interface InvoiceModalProps {
  invoice: InvoiceItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function InvoiceModal({ invoice, isOpen, onClose }: InvoiceModalProps) {
  const printRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  const invoiceDate = new Date(invoice.created_at).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const subtotal = invoice.subtotal || invoice.amount_paid;
  const taxAmount = invoice.tax_amount || 0;
  const cgst = Math.round((taxAmount / 2) * 100) / 100;
  const sgst = Math.round((taxAmount / 2) * 100) / 100;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(10, 15, 29, 0.75)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        overflowY: "auto",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          background: "#ffffff",
          color: "#0f172a",
          width: "100%",
          maxWidth: "760px",
          borderRadius: "16px",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          overflow: "hidden",
          position: "relative",
          margin: "auto",
        }}
      >
        {/* Modal Controls Bar (Hidden during print) */}
        <div
          className="no-print"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "14px 24px",
            background: "#f8fafc",
            borderBottom: "1px solid #e2e8f0",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700, fontSize: "14px" }}>
            <FileText size={18} color="#ff6b35" />
            <span>Tax Invoice #{invoice.invoice_number}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              type="button"
              onClick={handlePrint}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 14px",
                background: "linear-gradient(135deg, #ff6b35 0%, #ff8c42 100%)",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <Printer size={15} />
              <span>Print / Download PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: "none",
                border: "none",
                color: "#64748b",
                cursor: "pointer",
                padding: "6px",
                borderRadius: "6px",
                display: "flex",
                alignItems: "center",
              }}
              aria-label="Close invoice modal"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Printable Invoice Sheet */}
        <div
          ref={printRef}
          id="printable-invoice"
          style={{
            padding: "36px 40px",
            fontSize: "14px",
            lineHeight: 1.5,
            color: "#1e293b",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              borderBottom: "2px solid #ff6b35",
              paddingBottom: "20px",
              marginBottom: "24px",
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
                <span
                  style={{
                    width: "12px",
                    height: "12px",
                    borderRadius: "50%",
                    background: "#ff6b35",
                    display: "inline-block",
                  }}
                />
                <span style={{ fontSize: "22px", fontWeight: 800, letterSpacing: "-0.5px" }}>
                  Fusion<span style={{ color: "#ff6b35" }}>Tools</span>
                </span>
              </div>
              <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>
                Next-Gen Cloud Tools & SEO Intelligence Platform
              </p>
              <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748b" }}>
                billing@fusiontools.com · www.fusiontools.com
              </p>
            </div>

            <div style={{ textAlign: "right" }}>
              <span
                style={{
                  display: "inline-block",
                  fontSize: "11px",
                  fontWeight: 800,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "#ff6b35",
                  background: "rgba(255, 107, 53, 0.1)",
                  padding: "4px 10px",
                  borderRadius: "6px",
                  marginBottom: "8px",
                }}
              >
                TAX INVOICE / RECEIPT
              </span>
              <div style={{ fontSize: "18px", fontWeight: 700, color: "#0f172a" }}>
                {invoice.invoice_number}
              </div>
              <div style={{ fontSize: "12px", color: "#64748b" }}>Date: {invoiceDate}</div>
            </div>
          </div>

          {/* Billed To & Payment Details */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "24px",
              padding: "16px",
              background: "#f8fafc",
              borderRadius: "10px",
              marginBottom: "28px",
              border: "1px solid #e2e8f0",
            }}
          >
            <div>
              <span style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", color: "#64748b", letterSpacing: "0.05em" }}>
                Billed To
              </span>
              <div style={{ fontWeight: 700, fontSize: "15px", color: "#0f172a", marginTop: "4px" }}>
                {invoice.company_name || invoice.billing_name || "Valued Customer"}
              </div>
              {invoice.billing_name && invoice.company_name && (
                <div style={{ fontSize: "12px", color: "#475569" }}>Attn: {invoice.billing_name}</div>
              )}
              {invoice.gstin && (
                <div style={{ fontSize: "12px", fontWeight: 600, color: "#0f172a", marginTop: "2px" }}>
                  GSTIN: <span style={{ fontFamily: "monospace" }}>{invoice.gstin}</span>
                </div>
              )}
              {invoice.billing_email && (
                <div style={{ fontSize: "12px", color: "#475569" }}>{invoice.billing_email}</div>
              )}
              {invoice.billing_address && (
                <div style={{ fontSize: "12px", color: "#475569", marginTop: "4px" }}>
                  {[
                    invoice.billing_address.address_line1,
                    invoice.billing_address.address_line2,
                    invoice.billing_address.city,
                    invoice.billing_address.state,
                    invoice.billing_address.postal_code,
                    invoice.billing_address.country,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </div>
              )}
            </div>

            <div>
              <span style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", color: "#64748b", letterSpacing: "0.05em" }}>
                Payment Summary
              </span>
              <div style={{ marginTop: "4px" }}>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    background: "#ecfdf5",
                    color: "#059669",
                    padding: "3px 8px",
                    borderRadius: "6px",
                    fontSize: "12px",
                    fontWeight: 700,
                  }}
                >
                  <CheckCircle2 size={13} /> PAID
                </span>
              </div>
              <div style={{ fontSize: "12px", color: "#475569", marginTop: "6px" }}>
                <strong>Method:</strong> Razorpay Online
              </div>
              {invoice.razorpay_payment_id && (
                <div style={{ fontSize: "11px", color: "#64748b", fontFamily: "monospace", marginTop: "2px" }}>
                  Txn ID: {invoice.razorpay_payment_id}
                </div>
              )}
              <div style={{ fontSize: "12px", color: "#475569", marginTop: "2px" }}>
                <strong>SAC Code:</strong> 998313 (IT Software Services)
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginBottom: "24px",
            }}
          >
            <thead>
              <tr style={{ background: "#f1f5f9", textAlign: "left" }}>
                <th style={{ padding: "10px 14px", fontSize: "12px", fontWeight: 700, color: "#475569", borderRadius: "6px 0 0 6px" }}>
                  Description
                </th>
                <th style={{ padding: "10px 14px", fontSize: "12px", fontWeight: 700, color: "#475569", textAlign: "center" }}>
                  SAC Code
                </th>
                <th style={{ padding: "10px 14px", fontSize: "12px", fontWeight: 700, color: "#475569", textAlign: "center" }}>
                  Qty
                </th>
                <th style={{ padding: "10px 14px", fontSize: "12px", fontWeight: 700, color: "#475569", textAlign: "right", borderRadius: "0 6px 6px 0" }}>
                  Amount ({invoice.currency || "INR"})
                </th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid #e2e8f0" }}>
                <td style={{ padding: "14px", verticalAlign: "top" }}>
                  <div style={{ fontWeight: 600, color: "#0f172a" }}>{invoice.plan_name}</div>
                  <div style={{ fontSize: "12px", color: "#64748b" }}>
                    Access to FusionTools Suite and workspace credits
                  </div>
                </td>
                <td style={{ padding: "14px", textAlign: "center", color: "#475569", fontSize: "13px" }}>
                  998313
                </td>
                <td style={{ padding: "14px", textAlign: "center", color: "#475569", fontSize: "13px" }}>
                  1
                </td>
                <td style={{ padding: "14px", textAlign: "right", fontWeight: 600, color: "#0f172a" }}>
                  ₹{subtotal.toFixed(2)}
                </td>
              </tr>
            </tbody>
          </table>

          {/* Totals Breakdown */}
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <div style={{ width: "260px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", fontSize: "13px", color: "#475569" }}>
                <span>Subtotal:</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              {taxAmount > 0 ? (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", fontSize: "13px", color: "#475569" }}>
                    <span>CGST (9%):</span>
                    <span>₹{cgst.toFixed(2)}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", fontSize: "13px", color: "#475569" }}>
                    <span>SGST (9%):</span>
                    <span>₹{sgst.toFixed(2)}</span>
                  </div>
                </>
              ) : (
                <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", fontSize: "13px", color: "#475569" }}>
                  <span>Taxes (Included):</span>
                  <span>₹0.00</span>
                </div>
              )}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "10px 0 4px",
                  fontSize: "16px",
                  fontWeight: 800,
                  color: "#0f172a",
                  borderTop: "2px solid #e2e8f0",
                  marginTop: "6px",
                }}
              >
                <span>Total Paid:</span>
                <span style={{ color: "#ff6b35" }}>₹{invoice.amount_paid.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Footer Notes */}
          <div
            style={{
              marginTop: "40px",
              paddingTop: "20px",
              borderTop: "1px dashed #cbd5e1",
              fontSize: "11px",
              color: "#94a3b8",
              textAlign: "center",
            }}
          >
            This is a computer-generated invoice and requires no physical signature. Questions? Contact support@fusiontools.com.
          </div>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-invoice,
          #printable-invoice * {
            visibility: visible;
          }
          #printable-invoice {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 20mm !important;
            background: #ffffff !important;
            color: #000000 !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
