"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Layers,
  Sprout,
  Scale,
  Wallet,
  PlusCircle,
  AlertTriangle,
  Calendar,
  ExternalLink,
} from "lucide-react";
import { apiRequest, formatBDT, formatDate } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import KpiCard from "../../components/dashboard/KpiCard";
import {
  EmptyState,
  StatusBadge,
  TableSkeleton,
} from "../../components/ui/Primitives";

export default function OperatorOverviewPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiRequest("/operator/stats");
        if (active && res?.stats) {
          setStats(res.stats);
        }
      } catch {
        // graceful fallback
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const totalBatches = stats?.totalBatches || 0;
  const openBatches = stats?.openBatches || 0;
  const totalKgSold = stats?.totalKgSold || 0;
  const totalCapacityKg = stats?.totalCapacityKg || 0;
  const totalRevenue = stats?.totalRevenue || 0;
  const recentBatches = stats?.recentBatches || [];

  return (
    <div className="space-y-6">
      {/* Unverified Operator Banner (Required by specification) */}
      {!user?.isVerified && (
        <div className="flex items-start gap-3.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 sm:p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300">
            <AlertTriangle className="h-5 w-5" strokeWidth={1.75} />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-amber-900 dark:text-amber-200">
              Verification Pending
            </h2>
            <p className="mt-0.5 text-sm text-amber-800 dark:text-amber-300">
              Your account is waiting for admin verification. You can create batches
              after you are verified.
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium text-brand-500">
            {user?.farmName || "Farmer Cooperative Console"}
          </p>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-ink">
            Operator Harvest Overview
          </h1>
          <p className="mt-0.5 text-sm text-ink-soft">
            Live capacity and validated SSLCommerz earnings computed via MongoDB
            aggregation.
          </p>
        </div>

        {user?.isVerified ? (
          <Link
            href="/dashboard/operator/add-batch"
            className="kh-btn-primary self-start sm:self-auto py-2 text-xs"
          >
            <PlusCircle className="h-4 w-4" strokeWidth={1.75} />
            <span>Add a Batch</span>
          </Link>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-subtle px-3.5 py-2 text-xs font-medium text-ink-muted">
            Add Batch locked until verified
          </span>
        )}
      </div>

      {/* 4 Aggregation KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Batches"
          value={totalBatches.toLocaleString("en-IN")}
          note="All posted harvest lots"
          icon={Layers}
        />
        <KpiCard
          label="Open Batches"
          value={openBatches.toLocaleString("en-IN")}
          note="Accepting pre-orders"
          icon={Sprout}
          meterRatio={totalBatches > 0 ? openBatches / totalBatches : 0}
        />
        <KpiCard
          label="Total Kg Sold"
          value={`${totalKgSold.toLocaleString("en-IN")} kg`}
          note={
            totalCapacityKg > 0
              ? `Out of ${totalCapacityKg.toLocaleString("en-IN")} kg capacity`
              : "Validated pre-orders"
          }
          icon={Scale}
          meterRatio={totalCapacityKg > 0 ? totalKgSold / totalCapacityKg : 0}
        />
        <KpiCard
          label="Total Revenue (BDT)"
          value={formatBDT(totalRevenue)}
          note="Sum of valid payments"
          icon={Wallet}
          isHero
        />
      </div>

      {/* Recent Harvest Batches Table */}
      <div className="rounded-2xl border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-ink">
              Recent Harvest Batches
            </h2>
            <p className="text-xs text-ink-muted">
              Quick snapshot of your latest seasonal listings
            </p>
          </div>
          <Link
            href="/dashboard/operator/my-batches"
            className="text-xs font-semibold text-brand-500 hover:underline"
          >
            Manage all batches →
          </Link>
        </div>

        {loading ? (
          <div className="p-4">
            <TableSkeleton rows={4} />
          </div>
        ) : recentBatches.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No harvest batches posted yet"
              description={
                user?.isVerified
                  ? "Publish your first seasonal harvest batch to start accepting pre-orders from urban households."
                  : "Once an administrator verifies your operator account, you can publish harvest batches here."
              }
              actionLabel={user?.isVerified ? "Create First Batch" : null}
              actionHref={user?.isVerified ? "/dashboard/operator/add-batch" : null}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs font-medium text-ink-muted">
                  <th className="px-5 py-3">Batch</th>
                  <th className="px-4 py-3">Harvest Date</th>
                  <th className="px-4 py-3 text-right">Sold / Total Kg</th>
                  <th className="px-4 py-3 text-right">Price/Kg</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Orders</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {recentBatches.map((b) => {
                  const sold = Math.max(0, (b.totalKg || 0) - (b.availableKg || 0));
                  return (
                    <tr
                      key={b._id}
                      className="hover:bg-subtle/35 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={b.image}
                            alt={b.cropName}
                            className="h-10 w-10 shrink-0 rounded-xl object-cover bg-subtle"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-ink max-w-[240px]">
                              {b.title}
                            </p>
                            <p className="text-xs text-ink-muted">
                              {b.cropName} · {b.district}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-soft whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-harvest-500" />
                          {formatDate(b.harvestDate)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs font-medium text-ink tabular-nums">
                        {sold} / {b.totalKg} kg
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-ink tabular-nums">
                        {formatBDT(b.pricePerKg)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge
                          status={
                            b.status === "open" && b.availableKg <= 0
                              ? "sold_out"
                              : b.status
                          }
                        />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/dashboard/operator/my-batches/${b._id}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-brand-500 hover:underline"
                        >
                          <span>Buyer list</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
