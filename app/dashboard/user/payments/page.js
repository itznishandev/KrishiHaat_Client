"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CreditCard } from "lucide-react";
import { apiRequest, formatBDT, formatDate } from "../../../lib/api";
import {
  EmptyState,
  StatusBadge,
  TableSkeleton,
} from "../../../components/ui/Primitives";

export default function UserPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiRequest("/payments/my");
        if (active) {
          setPayments(Array.isArray(res?.payments) ? res.payments : []);
        }
      } catch (err) {
        if (active) toast.error(err?.message || "Failed to load payment history.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-brand-500">Buyer Workspace</p>
        <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-ink">
          Payment History
        </h1>
        <p className="mt-0.5 text-sm text-ink-soft">
          Every SSLCommerz transaction attempt and validated BDT payment on your
          account.
        </p>
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No payment transactions yet"
          description="Your SSLCommerz payment records will appear here after placing a pre-order."
          actionLabel="Browse Open Batches"
          actionHref="/batches"
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-subtle/40 text-xs font-medium text-ink-muted">
                  <th className="px-5 py-3.5">Batch / Crop</th>
                  <th className="px-4 py-3.5">Transaction ID</th>
                  <th className="px-4 py-3.5">Method</th>
                  <th className="px-4 py-3.5 text-right">Amount</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {payments.map((p) => (
                  <tr key={p._id} className="hover:bg-subtle/35 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-medium text-ink max-w-[260px] truncate">
                        {p.batchTitle || p.cropName}
                      </p>
                      <p className="text-xs text-ink-muted">{p.cropName}</p>
                    </td>
                    <td className="px-4 py-4 font-mono text-xs text-ink">
                      {p.tranId}
                    </td>
                    <td className="px-4 py-4 text-xs text-ink-soft">
                      {p.cardType || "SSLCommerz"}
                    </td>
                    <td className="px-4 py-4 text-right font-mono text-xs font-semibold text-ink tabular-nums">
                      {formatBDT(p.amount)}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-5 py-4 text-xs text-ink-soft whitespace-nowrap">
                      {formatDate(p.createdAt, true)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
