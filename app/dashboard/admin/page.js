"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Users,
  Sprout,
  Layers,
  Wallet,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { apiRequest, formatBDT, formatDate } from "../../lib/api";
import KpiCard from "../../components/dashboard/KpiCard";
import {
  CategoryRevenueChart,
  BatchStatusDonut,
} from "../../components/dashboard/RevenueCharts";
import { StatusBadge } from "../../components/ui/Primitives";

export default function AdminOverviewPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [verifyingId, setVerifyingId] = useState("");

  const loadStats = useCallback(async () => {
    try {
      const res = await apiRequest("/admin/stats");
      if (res?.stats) {
        setStats(res.stats);
      }
    } catch (err) {
      toast.error(err?.message || "Failed to load platform analytics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleQuickVerify = async (operatorId) => {
    setVerifyingId(operatorId);
    try {
      await apiRequest(`/admin/users/${operatorId}/verify`, {
        method: "PATCH",
        body: JSON.stringify({ isVerified: true }),
      });
      toast.success("Operator verified!");
      loadStats();
    } catch (err) {
      toast.error(err?.message || "Verification failed.");
    } finally {
      setVerifyingId("");
    }
  };

  const totalUsers = stats?.totalUsers || 0;
  const totalOperators = stats?.totalOperators || 0;
  const pendingOperators = stats?.pendingOperators || 0;
  const totalBatches = stats?.totalBatches || 0;
  const openBatches = stats?.openBatches || 0;
  const totalRevenue = stats?.totalRevenue || 0;
  const revenueByCategory = stats?.revenueByCategory || [];
  const batchesByStatus = stats?.batchesByStatus || [];
  const pendingList = stats?.pendingOperatorsList || [];
  const recentTx = stats?.recentTransactions || [];

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-3 pb-2 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium text-brand-500">
            Platform Governance · MongoDB Aggregation
          </p>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-ink">
            Admin Overview Analytics
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/dashboard/admin/crops" className="kh-btn-secondary py-2 text-xs">
            Manage Crops
          </Link>
          <Link href="/dashboard/admin/users" className="kh-btn-primary py-2 text-xs">
            <span>Verify Operators</span>
            {pendingOperators > 0 && (
              <span className="rounded-full bg-white/20 px-1.5 py-0.5 font-mono text-[11px]">
                {pendingOperators}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Row 1: 4 Executive KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Users"
          value={totalUsers.toLocaleString("en-IN")}
          note={`${stats?.buyerCount || 0} buyers · ${totalOperators} operators`}
          icon={Users}
        />
        <KpiCard
          label="Total Operators"
          value={totalOperators.toLocaleString("en-IN")}
          note={
            pendingOperators > 0
              ? `${pendingOperators} waiting for verification`
              : "All operators verified"
          }
          icon={ShieldCheck}
          meterRatio={
            totalOperators > 0
              ? (totalOperators - pendingOperators) / totalOperators
              : 1
          }
        />
        <KpiCard
          label="Total Batches"
          value={totalBatches.toLocaleString("en-IN")}
          note={`${openBatches} open · ${(
            stats?.totalSoldKg || 0
          ).toLocaleString("en-IN")} kg pre-booked`}
          icon={Layers}
          meterRatio={totalBatches > 0 ? openBatches / totalBatches : 0}
        />
        <KpiCard
          label="Total Revenue (BDT)"
          value={formatBDT(totalRevenue)}
          note={`${stats?.validTransactions || 0} valid SSLCommerz payments`}
          icon={Wallet}
          isHero
          barSeries={revenueByCategory.map((c) => c.revenue)}
        />
      </div>

      {/* Row 2: 8-Col Category Revenue Columns + 4-Col Batch Status Donut (Flush Height) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <CategoryRevenueChart
            data={revenueByCategory}
            totalRevenue={totalRevenue}
          />
        </div>
        <div className="lg:col-span-4">
          <BatchStatusDonut
            batchesByStatus={batchesByStatus}
            totalBatches={totalBatches}
          />
        </div>
      </div>

      {/* Row 3: 5-Col Pending Operator Queue + 7-Col Recent Transactions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Pending Operator Verification Queue */}
        <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-ink">
                  Operators Waiting for Verification
                </h2>
                <p className="text-xs text-ink-muted">
                  Approve cooperatives before they can list batches
                </p>
              </div>
              <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-amber-700 dark:text-amber-300">
                {pendingOperators}
              </span>
            </div>

            {loading ? (
              <div className="p-5 space-y-3 animate-pulse">
                <div className="h-12 rounded-xl bg-subtle" />
                <div className="h-12 rounded-xl bg-subtle" />
              </div>
            ) : pendingList.length === 0 ? (
              <div className="px-5 py-10 text-center text-xs text-ink-muted">
                All registered farmer operators are currently verified.
              </div>
            ) : (
              <div className="divide-y divide-line">
                {pendingList.map((op) => (
                  <div
                    key={op._id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">
                        {op.farmName || op.name}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {op.name} · {op.district}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={verifyingId === op._id}
                      onClick={() => handleQuickVerify(op._id)}
                      className="kh-btn-primary shrink-0 px-3 py-1.5 text-xs"
                    >
                      {verifyingId === op._id ? "Verifying..." : "Verify"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-line px-5 py-3">
            <Link
              href="/dashboard/admin/users?role=operator"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-500 hover:underline"
            >
              <span>Manage all operator accounts</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Recent Transactions Feed */}
        <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface lg:col-span-7">
          <div>
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-ink">
                  Recent Platform Transactions
                </h2>
                <p className="text-xs text-ink-muted">
                  Live SSLCommerz payment ledger across all cooperatives
                </p>
              </div>
              <Link
                href="/dashboard/admin/transactions"
                className="text-xs font-semibold text-brand-500 hover:underline"
              >
                Full ledger →
              </Link>
            </div>

            {loading ? (
              <div className="p-5 space-y-3 animate-pulse">
                <div className="h-10 rounded-xl bg-subtle" />
                <div className="h-10 rounded-xl bg-subtle" />
                <div className="h-10 rounded-xl bg-subtle" />
              </div>
            ) : recentTx.length === 0 ? (
              <div className="px-5 py-10 text-center text-xs text-ink-muted">
                No payment transactions recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-line text-ink-muted">
                      <th className="px-5 py-2.5 font-medium">Tran ID</th>
                      <th className="px-4 py-2.5 font-medium">Crop</th>
                      <th className="px-4 py-2.5 font-medium text-right">Amount</th>
                      <th className="px-4 py-2.5 font-medium">Status</th>
                      <th className="px-5 py-2.5 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {recentTx.map((tx) => (
                      <tr key={tx._id} className="hover:bg-subtle/35">
                        <td className="px-5 py-3 font-mono text-ink">
                          {tx.tranId}
                        </td>
                        <td className="px-4 py-3 text-ink-soft">
                          {tx.cropName}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-ink tabular-nums">
                          {formatBDT(tx.amount)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={tx.status} />
                        </td>
                        <td className="px-5 py-3 text-ink-muted whitespace-nowrap">
                          {formatDate(tx.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="border-t border-line px-5 py-3 text-xs text-ink-muted flex items-center justify-between">
            <span>Active crops in catalog: {stats?.totalCrops || 0}</span>
            <Link
              href="/dashboard/admin/crops"
              className="font-semibold text-brand-500 hover:underline"
            >
              Open Crop Catalog →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
