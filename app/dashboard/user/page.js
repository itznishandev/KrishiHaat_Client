"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Truck,
  Scale,
  Wallet,
  ArrowRight,
  Sparkles,
  Calendar,
} from "lucide-react";
import { apiRequest, formatBDT, formatDate } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import KpiCard from "../../components/dashboard/KpiCard";
import {
  EmptyState,
  StatusBadge,
  TableSkeleton,
} from "../../components/ui/Primitives";

export default function UserOverviewPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiRequest("/user/stats");
        if (active && res?.stats) {
          setStats(res.stats);
        }
      } catch {
        // handled with zero-fallbacks
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const totalOrders = stats?.totalOrders || 0;
  const activeOrders = stats?.activeOrders || 0;
  const totalKg = stats?.totalKgPurchased || 0;
  const totalSpent = stats?.totalSpent || 0;
  const recentOrders = stats?.recentOrders || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium text-brand-500">Buyer Console</p>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-ink">
            Harvest Pre-Order Overview
          </h1>
          <p className="mt-0.5 text-sm text-ink-soft">
            Monitor active seasonal allocations and delivery schedules for{" "}
            {user?.district || "your household"}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/ai-assistant" className="kh-btn-secondary py-2 text-xs">
            <Sparkles className="h-4 w-4 text-brand-500" strokeWidth={1.75} />
            <span>AI Harvest Advisor</span>
          </Link>
          <Link href="/batches" className="kh-btn-primary py-2 text-xs">
            <span>Browse Open Batches</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Orders"
          value={totalOrders.toLocaleString("en-IN")}
          note="All seasonal bookings"
          icon={ShoppingBag}
        />
        <KpiCard
          label="Active Orders"
          value={activeOrders.toLocaleString("en-IN")}
          note="Confirmed & dispatched"
          icon={Truck}
          meterRatio={totalOrders > 0 ? activeOrders / totalOrders : 0}
        />
        <KpiCard
          label="Total Kg Purchased"
          value={`${totalKg.toLocaleString("en-IN")} kg`}
          note="Validated farm produce"
          icon={Scale}
        />
        <KpiCard
          label="Total Spent (BDT)"
          value={formatBDT(totalSpent)}
          note="Paid via SSLCommerz"
          icon={Wallet}
          isHero
        />
      </div>

      {/* Recent Pre-Orders Table */}
      <div className="rounded-2xl border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-ink">Recent Pre-Orders</h2>
            <p className="text-xs text-ink-muted">
              Your latest harvest bookings and fulfilment statuses
            </p>
          </div>
          <Link
            href="/dashboard/user/orders"
            className="text-xs font-semibold text-brand-500 hover:underline"
          >
            View all orders →
          </Link>
        </div>

        {loading ? (
          <div className="p-4">
            <TableSkeleton rows={4} />
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No harvest orders yet"
              description="Browse open seasonal harvest batches to reserve fresh produce straight from verified cooperatives."
              actionLabel="Explore Open Harvests"
              actionHref="/batches"
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs font-medium text-ink-muted">
                  <th className="px-5 py-3">Harvest Batch</th>
                  <th className="px-4 py-3">Cooperative</th>
                  <th className="px-4 py-3 text-right">Quantity</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3">Harvest Date</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {recentOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="hover:bg-subtle/40 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={order.image}
                          alt={order.cropName}
                          className="h-10 w-10 shrink-0 rounded-xl object-cover bg-subtle"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-ink max-w-[230px]">
                            {order.batchTitle}
                          </p>
                          <p className="font-mono text-[11px] text-ink-muted">
                            {order.tranId}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink-soft">
                      {order.farmName}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-medium text-ink tabular-nums">
                      {order.quantityKg} kg
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-ink tabular-nums">
                      {formatBDT(order.totalAmount)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink-soft">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-harvest-500" />
                        {formatDate(order.harvestDate)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge status={order.status} />
                        <StatusBadge status={order.paymentStatus} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
