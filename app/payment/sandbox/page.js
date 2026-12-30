"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ShieldCheck, CreditCard } from "lucide-react";
import { apiRequest, formatBDT, resolveApiBaseUrl } from "../../lib/api";

function SandboxFallbackContent() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId") || "";
  const sig = searchParams.get("sig") || "";
  const [order, setOrder] = useState(null);
  const [method, setMethod] = useState("bKash");

  useEffect(() => {
    if (!tranId) return;
    apiRequest(`/payment/transaction/${encodeURIComponent(tranId)}`)
      .then((res) => setOrder(res?.order || null))
      .catch(() => {});
  }, [tranId]);

  const apiBase = resolveApiBaseUrl();

  return (
    <div className="kh-container flex min-h-[72vh] items-center justify-center py-12">
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <div className="flex items-center gap-2 text-xs font-medium text-brand-500">
          <ShieldCheck className="h-4 w-4" />
          <span>SSLCommerz Sandbox Verification</span>
        </div>
        <h1 className="mt-2 text-xl font-semibold text-ink">
          Complete Sandbox Payment
        </h1>
        {order && (
          <div className="mt-4 rounded-xl border border-line bg-canvas p-4 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-ink-muted">Batch</span>
              <span className="font-medium text-ink truncate max-w-[220px]">
                {order.batchTitle}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Quantity</span>
              <span className="font-mono text-ink">{order.quantityKg} kg</span>
            </div>
            <div className="flex justify-between border-t border-line pt-1.5 text-sm font-semibold text-ink">
              <span>Payable</span>
              <span className="font-mono text-brand-500">
                {formatBDT(order.totalAmount)}
              </span>
            </div>
          </div>
        )}

        <div className="mt-4">
          <label className="mb-1.5 block text-xs font-medium text-ink">
            Sandbox Payment Method
          </label>
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className="kh-select"
          >
            <option value="bKash">bKash Mobile Banking</option>
            <option value="Nagad">Nagad Mobile Banking</option>
            <option value="VISA">VISA Debit / Credit Card</option>
            <option value="Mastercard">Mastercard</option>
          </select>
        </div>

        <div className="mt-6 space-y-2.5">
          <form method="POST" action={`${apiBase}/payment/success`}>
            <input type="hidden" name="tran_id" value={tranId} />
            <input type="hidden" name="val_id" value={`VAL-${tranId}`} />
            <input type="hidden" name="card_type" value={method} />
            <input type="hidden" name="sig" value={sig} />
            <input
              type="hidden"
              name="value_a"
              value={typeof window !== "undefined" ? window.location.origin : ""}
            />
            <button type="submit" className="kh-btn-primary w-full py-2.5">
              <CreditCard className="h-4 w-4" />
              <span>Authorize Sandbox Success</span>
            </button>
          </form>

          <div className="grid grid-cols-2 gap-2">
            <form method="POST" action={`${apiBase}/payment/fail`}>
              <input type="hidden" name="tran_id" value={tranId} />
              <input type="hidden" name="card_type" value={method} />
              <input
                type="hidden"
                name="value_a"
                value={typeof window !== "undefined" ? window.location.origin : ""}
              />
              <button type="submit" className="kh-btn-danger w-full">
                Simulate Fail
              </button>
            </form>

            <form method="POST" action={`${apiBase}/payment/cancel`}>
              <input type="hidden" name="tran_id" value={tranId} />
              <input type="hidden" name="card_type" value={method} />
              <input
                type="hidden"
                name="value_a"
                value={typeof window !== "undefined" ? window.location.origin : ""}
              />
              <button type="submit" className="kh-btn-secondary w-full py-2">
                Cancel
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SandboxFallbackPage() {
  return (
    <Suspense fallback={<div className="kh-container py-16" />}>
      <SandboxFallbackContent />
    </Suspense>
  );
}
