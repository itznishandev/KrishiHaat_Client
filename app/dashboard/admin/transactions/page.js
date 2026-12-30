"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { Search, Wallet, Receipt } from "lucide-react";
import { apiRequest, formatBDT, formatDate } from "../../../lib/api";
import {
  EmptyState,
  StatusBadge,
  TableSkeleton,
} from "../../../components/ui/Primitives";

const TX_FILTERS = [
  { key: "All", label: "All Transactions" },
  { key: "VALID", label: "VALID" },
  { key: "FAILED", label: "FAILED" },
  { key: "CANCELLED", label: "CANCELLED" },
];

export default function AdminTransactionsPage() {
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [payments, setPayments] = useState([]);
  const [totalValidRevenue, setTotalValidRevenue] = useState(0);
  const [validCount, setValidCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== "All") qs.set("status", statusFilter);
      if (search.trim()) qs.set("search", search.trim());
      const res = await apiRequest(`/admin/payments?${qs.toString()}`);
      setPayments(Array.isArray(res?.payments) ? res.payments : []);
      setTotalValidRevenue(Number(res?.totalValidRevenue) || 0);
      setValidCount(Number(res?.validCount) || 0);
    } catch (err) {
      toast.error(err?.message || "Failed to load transactions.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadPayments();
    }, 220);
    return () => clearTimeout(timer);
  }, [loadPayments]);

  return (
    <div className="space-y-6">
      {/* Header + Total Valid Revenue Banner above table */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium text-brand-500">Financial Audit</p>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-ink">
            SSLCommerz Transactions
          </h1>
          <p className="mt-0.5 text-sm text-ink-soft">
            Complete platform payment ledger across all buyers and farmer
            cooperatives.
          </p>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl border border-brand-500/30 bg-brand-500 px-5 py-3.5 text-white dark:text-[#09120B]">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 dark:bg-black/15">
            <Wallet className="h-5 w-5" strokeWidth={1.75} />
          </span>
          <div>
            <p className="text-xs font-medium opacity-85">Total Valid Revenue</p>
            <p className="font-mono text-xl font-semibold tabular-nums">
              {formatBDT(totalValidRevenue)}
            </p>
            <p className="text-[11px] opacity-80">
              {validCount} validated SSLCommerz payment(s)
            </p>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface p-3.5 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {TX_FILTERS.map((tf) => {
            const active = statusFilter === tf.key;
            return (
              <button
                key={tf.key}
                type="button"
                onClick={() => setStatusFilter(tf.key)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-brand-500 text-white dark:text-[#09120B]"
                    : "text-ink-soft hover:bg-subtle hover:text-ink"
                }`}
              >
                {tf.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tranId, buyer, crop..."
            className="kh-input py-2 pl-8 text-xs"
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={6} />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No transactions found"
          description="No payment records match your current status filter."
          actionLabel="Show All Transactions"
          onAction={() => {
            setStatusFilter("All");
            setSearch("");
          }}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-subtle/40 text-xs font-medium text-ink-muted">
                  <th className="px-5 py-3.5">Transaction ID</th>
                  <th className="px-4 py-3.5">Buyer</th>
                  <th className="px-4 py-3.5">Operator</th>
                  <th className="px-4 py-3.5">Crop</th>
                  <th className="px-4 py-3.5 text-right">Amount</th>
                  <th className="px-4 py-3.5">Method</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {payments.map((p) => (
                  <tr key={p._id} className="hover:bg-subtle/35 transition-colors">
                    <td className="px-5 py-4 font-mono text-xs font-medium text-ink">
                      {p.tranId}
                    </td>
                    <td className="px-4 py-4 text-xs text-ink-soft">
                      {p.buyerEmail}
                    </td>
                    <td className="px-4 py-4 text-xs text-ink-soft">
                      {p.operatorEmail}
                    </td>
                    <td className="px-4 py-4 text-xs font-medium text-ink">
                      {p.cropName}
                    </td>
                    <td className="px-4 py-4 text-right font-mono text-xs font-semibold text-ink tabular-nums">
                      {formatBDT(p.amount)}
                    </td>
                    <td className="px-4 py-4 text-xs text-ink-soft">
                      {p.cardType || "SSLCommerz"}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-5 py-4 text-xs text-ink-muted whitespace-nowrap">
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
