"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Search, Calendar, ExternalLink } from "lucide-react";
import { apiRequest, formatBDT, formatDate } from "../../../lib/api";
import {
  EmptyState,
  StatusBadge,
  TableSkeleton,
} from "../../../components/ui/Primitives";

const BATCH_FILTERS = [
  { key: "All", label: "All Batches" },
  { key: "open", label: "Open" },
  { key: "dispatched", label: "Dispatched" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
];

export default function AdminAllBatchesPage() {
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadBatches = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== "All") qs.set("status", statusFilter);
      if (search.trim()) qs.set("search", search.trim());
      const res = await apiRequest(`/admin/batches?${qs.toString()}`);
      setBatches(Array.isArray(res?.batches) ? res.batches : []);
    } catch (err) {
      toast.error(err?.message || "Failed to load platform batches.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadBatches();
    }, 220);
    return () => clearTimeout(timer);
  }, [loadBatches]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-brand-500">Read-Only Audit</p>
        <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-ink">
          All Harvest Batches
        </h1>
        <p className="mt-0.5 text-sm text-ink-soft">
          Platform-wide monitor of every harvest lot, cooperative allocation, and
          dispatch status.
        </p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface p-3.5 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {BATCH_FILTERS.map((bf) => {
            const active = statusFilter === bf.key;
            return (
              <button
                key={bf.key}
                type="button"
                onClick={() => setStatusFilter(bf.key)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-brand-500 text-white dark:text-[#09120B]"
                    : "text-ink-soft hover:bg-subtle hover:text-ink"
                }`}
              >
                {bf.label}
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
            placeholder="Search batch, farm, crop..."
            className="kh-input py-2 pl-8 text-xs"
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={6} />
      ) : batches.length === 0 ? (
        <EmptyState
          title="No batches match your filter"
          description="Clear the status filter or search query to inspect all harvest lots."
          actionLabel="Show All Batches"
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
                  <th className="px-5 py-3.5">Harvest Batch</th>
                  <th className="px-4 py-3.5">Operator / Farm</th>
                  <th className="px-4 py-3.5">Crop</th>
                  <th className="px-4 py-3.5">Harvest Date</th>
                  <th className="px-4 py-3.5 text-right">Sold / Total Kg</th>
                  <th className="px-4 py-3.5 text-right">Rate</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {batches.map((b) => {
                  const sold = Math.max(0, (b.totalKg || 0) - (b.availableKg || 0));
                  return (
                    <tr key={b._id} className="hover:bg-subtle/35 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={b.image}
                            alt={b.title}
                            className="h-10 w-10 shrink-0 rounded-xl object-cover bg-subtle"
                          />
                          <div className="min-w-0">
                            <Link
                              href={`/batches/${b._id}`}
                              className="inline-flex items-center gap-1 font-medium text-ink hover:text-brand-500 max-w-[240px]"
                            >
                              <span className="truncate">{b.title}</span>
                              <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                            </Link>
                            <p className="text-xs text-ink-muted">{b.district}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-xs">
                        <p className="font-medium text-ink">{b.farmName}</p>
                        <p className="text-ink-muted">{b.operatorEmail}</p>
                      </td>

                      <td className="px-4 py-4 text-xs text-ink-soft">
                        {b.cropName}
                      </td>

                      <td className="px-4 py-4 text-xs text-ink-soft whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-harvest-500" />
                          {formatDate(b.harvestDate)}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-right font-mono text-xs font-medium text-ink tabular-nums">
                        {sold} / {b.totalKg} kg
                      </td>

                      <td className="px-4 py-4 text-right font-mono text-xs font-semibold text-ink tabular-nums">
                        {formatBDT(b.pricePerKg)}/kg
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge
                          status={
                            b.status === "open" && b.availableKg <= 0
                              ? "sold_out"
                              : b.status
                          }
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
