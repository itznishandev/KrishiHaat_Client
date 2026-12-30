"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  AlertTriangle,
  Download,
  ArrowRight,
  Calendar,
} from "lucide-react";
import { apiRequest, formatBDT, formatDate } from "../../lib/api";
import { downloadOrderInvoicePdf } from "../../lib/invoicePdf";
import { StatusBadge } from "../../components/ui/Primitives";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId") || "";
  const oversoldParam = searchParams.get("oversold") === "1";

  const [order, setOrder] = useState(null);
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(Boolean(tranId));

  useEffect(() => {
    if (!tranId) return;
    let active = true;
    (async () => {
      try {
        const res = await apiRequest(
          `/payment/transaction/${encodeURIComponent(tranId)}`
        );
        if (active) {
          setOrder(res?.order || null);
          setPayment(res?.payment || null);
        }
      } catch {
        // leave graceful fallback
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [tranId]);

  const isOversold =
    oversoldParam || order?.paymentStatus === "refund_pending";

  return (
    <div className="kh-container flex min-h-[72vh] items-center justify-center py-12">
      <div className="w-full max-w-lg rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <span
            className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
              isOversold
                ? "bg-amber-500/15 text-amber-600 dark:text-amber-300"
                : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
            }`}
          >
            {isOversold ? (
              <AlertTriangle className="h-7 w-7" strokeWidth={1.75} />
            ) : (
              <CheckCircle2 className="h-7 w-7" strokeWidth={1.75} />
            )}
          </span>

          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-ink">
            {isOversold
              ? "Batch Sold Out — Refund Pending"
              : "Harvest Pre-Order Confirmed"}
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            {isOversold
              ? "Your payment was validated by SSLCommerz, but another buyer claimed the final remaining kilograms moments earlier. To prevent overselling, your order is marked Refund Pending for a full refund."
              : "SSLCommerz validated your payment and locked your kilogram allocation directly with the farmer cooperative."}
          </p>
        </div>

        {loading ? (
          <div className="mt-6 h-40 animate-pulse rounded-xl bg-subtle" />
        ) : order ? (
          <div className="mt-6 rounded-xl border border-line bg-canvas p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between border-b border-line pb-2.5">
              <span className="text-ink-muted">Transaction ID</span>
              <span className="font-mono font-semibold text-ink">
                {order.tranId}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Harvest Batch</span>
              <span className="font-medium text-ink text-right max-w-[240px] truncate">
                {order.batchTitle}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Cooperative</span>
              <span className="font-medium text-ink">{order.farmName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Reserved Quantity</span>
              <span className="font-mono font-semibold text-ink tabular-nums">
                {order.quantityKg} kg
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Expected Harvest</span>
              <span className="inline-flex items-center gap-1 font-medium text-ink">
                <Calendar className="h-3.5 w-3.5 text-harvest-500" />
                {formatDate(order.harvestDate)}
              </span>
            </div>
            {payment?.cardType && (
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Payment Method</span>
                <span className="font-medium text-ink">{payment.cardType}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Status</span>
              <div className="flex items-center gap-1.5">
                <StatusBadge status={order.status} />
                <StatusBadge status={order.paymentStatus} />
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-2.5 text-sm font-semibold text-ink">
              <span>Amount Validated</span>
              <span className="font-mono text-brand-500 tabular-nums">
                {formatBDT(order.totalAmount)}
              </span>
            </div>
          </div>
        ) : tranId ? (
          <div className="mt-6 rounded-xl border border-line bg-canvas p-4 text-center text-xs text-ink-soft">
            Transaction Reference:{" "}
            <strong className="font-mono text-ink">{tranId}</strong>
          </div>
        ) : null}

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <Link href="/dashboard/user/orders" className="kh-btn-primary flex-1">
            <span>Go to My Orders</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
          {order && (
            <button
              type="button"
              onClick={() => downloadOrderInvoicePdf(order)}
              className="kh-btn-secondary"
            >
              <Download className="h-4 w-4" strokeWidth={1.75} />
              <span>Invoice PDF</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="kh-container flex min-h-[70vh] items-center justify-center">
          <div className="h-80 w-full max-w-lg animate-pulse rounded-2xl bg-subtle" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
